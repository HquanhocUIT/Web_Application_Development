import { mkdir, readFile, writeFile, readdir } from 'node:fs/promises'
import { spawn, execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { chromium } from '@playwright/test'
import { z } from 'zod'
import { serve } from '../tests/fixtures/serve.js'

const run = z.string().regex(/^[a-z][a-z0-9-]{0,40}$/).parse(process.argv[2] ?? 'before')
const directory = `verification/lighthouse/${run}`
await mkdir('verification/lighthouse', { recursive: true })
await mkdir(directory) // Never overwrite a prior measurement.
const host = serve(4189, 'web-dist')
await new Promise<void>((done) => host.listening ? done() : host.once('listening', done))
const reportSchema = z.object({
  lighthouseVersion: z.string(), fetchTime: z.string(), requestedUrl: z.string(), userAgent: z.string(),
  configSettings: z.record(z.string(), z.unknown()),
  categories: z.record(z.string(), z.object({ score: z.number().nullable() })),
  audits: z.record(z.string(), z.object({ score: z.number().nullable(), title: z.string(), numericValue: z.number().optional(), displayValue: z.string().optional() })),
})
const buildHashes: Record<string, string> = {}
async function hash(directory: string) {
  for (const item of await readdir(directory, { withFileTypes: true })) {
    const path = `${directory}/${item.name}`
    if (item.isDirectory()) await hash(path)
    else buildHashes[path] = createHash('sha256').update(await readFile(path)).digest('hex')
  }
}
try {
  await hash('web-dist')
  const summary = []
  for (const formFactor of ['mobile', 'desktop'] as const) {
    const prefix = `${directory}/${formFactor}`
    const args = ['node_modules/lighthouse/cli/index.js', 'http://127.0.0.1:4189/', '--quiet', '--output=json', '--output=html', `--output-path=${prefix}`,
      '--only-categories=performance,accessibility,best-practices,seo', '--chrome-flags=--headless', ...(formFactor === 'desktop' ? ['--preset=desktop'] : [])]
    await new Promise<void>((done, fail) => {
      const child = spawn(process.execPath, args, { stdio: 'inherit', windowsHide: true, env: { ...process.env, CHROME_PATH: chromium.executablePath() } })
      child.once('error', fail); child.once('exit', (code) => code === 0 ? done() : fail(new Error(`Lighthouse exited ${code}`)))
    })
    const raw = JSON.parse(await readFile(`${prefix}.report.json`, 'utf8')) as unknown
    const report = reportSchema.parse(raw)
    const htmlPath = `${prefix}.report.html`
    await writeFile(htmlPath, (await readFile(htmlPath, 'utf8')).replace(/[\t ]+$/gm, '')) // Cosmetic Git whitespace only; raw JSON unchanged.
    const scores = Object.fromEntries(Object.entries(report.categories).map(([name, value]) => [name, value.score === null ? null : Math.round(value.score * 100)]))
    const result = { formFactor, scores, lighthouseVersion: report.lighthouseVersion, fetchTime: report.fetchTime, browser: report.userAgent,
      url: report.requestedUrl, config: report.configSettings,
      metrics: Object.fromEntries(['largest-contentful-paint', 'cumulative-layout-shift', 'total-blocking-time', 'first-contentful-paint', 'speed-index'].map((name) => [name, report.audits[name]?.numericValue ?? null])),
      failedAudits: Object.entries(report.audits).filter(([, value]) => value.score !== null && value.score < 1).map(([id, value]) => ({ id, ...value })) }
    summary.push(result)
    console.info(JSON.stringify({ formFactor, scores, metrics: result.metrics, failures: result.failedAudits.map((a) => a.id) }))
  }
  await writeFile(`${directory}/summary.json`, JSON.stringify({
    scope: 'HW4 production frontend with original fictional demo, Express security headers and synthetic local auth adapter; Firebase unconfigured, real sign-in/upload enabled only with operator config. Not live provider evidence.',
    node: process.version, sourceCommit: execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim(),
    dirtySource: execFileSync('git', ['status', '--porcelain', '--', 'src', 'scripts', 'vite.config.ts', 'package.json', 'package-lock.json'], { encoding: 'utf8' }).trim(),
    chromeFlags: '--headless (sandbox retained)', buildHashes, summary,
    inp: 'Navigation Lighthouse does not measure INP; TBT is not INP.',
  }, null, 2))
} finally { await new Promise<void>((done, fail) => { host.closeAllConnections(); host.close((error) => error ? fail(error) : done()) }) }

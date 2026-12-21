import { spawn, type ChildProcess } from 'node:child_process'
import { existsSync } from 'node:fs'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { setTimeout as delay } from 'node:timers/promises'
import { chromium, expect } from '@playwright/test'
import { z } from 'zod'

// Observes the actual production/development demo entry, not the identity/storage fixture.
const run = z.enum(['performance-before', 'performance-after', 'performance-diagnostic', 'performance-stable', 'performance-software']).parse(process.argv[2] ?? 'performance-after')
const directory = resolve('verification', run)
const auditBrowser = z.string().min(1).parse(process.env.CHROME_PATH ?? chromium.executablePath())
const chromeFlags = `--headless=new --no-sandbox --disable-dev-shm-usage${run === 'performance-software' ? ' --disable-gpu' : ''}`
await mkdir(`${directory}/lighthouse`, { recursive: true })
async function start(mode: 'dev' | 'preview', port: number) {
  const child = spawn(process.execPath, ['node_modules/vite/bin/vite.js', mode === 'dev' ? '--host' : 'preview', ...(mode === 'dev' ? ['127.0.0.1'] : ['--host', '127.0.0.1']), '--port', String(port), '--strictPort'], { stdio: 'ignore', windowsHide: true })
  const url = `http://127.0.0.1:${port}`
  for (let attempt = 0; attempt < 100; attempt++) {
    if (child.exitCode !== null) throw new Error(`${mode} server exited before readiness`)
    try { if ((await fetch(url)).ok) return { child, url } } catch { /* server is still starting */ }
    await delay(100)
  }
  child.kill()
  throw new Error(`${mode} server was not ready`)
}
async function inspect(mode: 'development' | 'production', url: string) {
  const browser = await chromium.launch({ headless: true, executablePath: auditBrowser, args: run === 'performance-software' ? ['--disable-gpu'] : [] })
  const diagnostics: string[] = []
  try {
    const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } })
    page.on('console', (message) => { if (['warning', 'error'].includes(message.type())) diagnostics.push(message.text()) })
    page.on('pageerror', (error) => diagnostics.push(error.message))
    await page.goto(url, { waitUntil: 'networkidle', timeout: 60_000 })
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('The community edit')
    expect(await page.locator('html').evaluate((root) => getComputedStyle(root).getPropertyValue('--green').trim())).toBe('#245943')
    await page.getByRole('button', { name: /A better kind of replay/ }).click()
    await page.getByRole('dialog').getByRole('button', { name: 'Next story' }).click()
    await page.keyboard.press('Escape')
    const like = page.getByRole('button', { name: 'Like post by Mira Park' })
    await like.click(); await expect(like).toHaveAttribute('aria-pressed', 'true')
    await page.getByRole('button', { name: 'Save post by Mira Park' }).click()
    await page.getByRole('button', { name: 'Saved', exact: true }).click()
    await expect(page.getByRole('region', { name: 'Newsfeed' }).getByRole('article')).toHaveCount(1)
    await writeFile(`${directory}/${mode}-console.json`, JSON.stringify({ observedAt: new Date().toISOString(), mode, url, flows: ['demo load', 'story open/navigation/Escape', 'like', 'save/filter'], diagnostics }, null, 2))
    expect(diagnostics).toEqual([])
  } finally { await browser.close() }
}
async function command(args: string[]): Promise<void> {
  const child = spawn(process.execPath, args, { windowsHide: true, stdio: 'inherit', env: { ...process.env, CHROME_PATH: auditBrowser } })
  await new Promise<void>((done, fail) => { child.once('error', fail); child.once('exit', (code) => code === 0 ? done() : fail(new Error(`Audit process exited ${code}`))) })
}
let server: ChildProcess | undefined
try {
  const development = await start('dev', 4176)
  server = development.child
  await inspect('development', development.url)
  server.kill(); server = undefined
  const production = await start('preview', 4173)
  server = production.child
  await inspect('production', production.url)
  const summaries: unknown[] = []
  const resultSchema = z.object({
    lighthouseVersion: z.string(), fetchTime: z.string(), requestedUrl: z.string(), userAgent: z.string(),
    categories: z.record(z.string(), z.object({ score: z.number().nullable() })),
    audits: z.record(z.string(), z.object({ score: z.number().nullable(), title: z.string(), displayValue: z.string().optional(), numericValue: z.number().optional() })),
  })
  const formFactors = run === 'performance-diagnostic' || run === 'performance-software' ? ['mobile'] as const : ['desktop', 'mobile'] as const
  for (const formFactor of formFactors) {
    const prefix = `${directory}/lighthouse/${formFactor}`
    await command(['node_modules/lighthouse/cli/index.js', production.url, '--quiet', '--output=json', '--output=html', `--output-path=${prefix}`, '--only-categories=performance,accessibility,best-practices,seo', `--chrome-flags=${chromeFlags}`, ...(formFactor === 'desktop' ? ['--preset=desktop'] : []), ...(run === 'performance-diagnostic' ? ['--save-assets'] : [])])
    const htmlPath = `${prefix}.report.html`
    if (existsSync(htmlPath)) await writeFile(htmlPath, (await readFile(htmlPath, 'utf8')).replace(/[\t ]+$/gm, ''))
    const reportPath = existsSync(`${prefix}.report.json`) ? `${prefix}.report.json` : `${prefix}.json`
    const report = resultSchema.parse(JSON.parse(await readFile(reportPath, 'utf8')) as unknown)
    const scores = Object.fromEntries(Object.entries(report.categories).map(([name, category]) => [name, category.score === null ? null : Math.round(category.score * 100)]))
    const failed = Object.entries(report.audits).filter(([, audit]) => audit.score !== null && audit.score < 1).map(([id, audit]) => ({ id, title: audit.title, score: audit.score, displayValue: audit.displayValue }))
    const result = { formFactor, mode: 'production fictional demo; no live provider session', lighthouseVersion: report.lighthouseVersion, browser: report.userAgent, chromeFlags, fetchTime: report.fetchTime, url: report.requestedUrl, scores, failed }
    summaries.push(result)
    console.info(JSON.stringify(result))
  }
  await writeFile(`${directory}/lighthouse-summary.json`, JSON.stringify(summaries, null, 2))
} finally { server?.kill() }

import { execFile } from 'node:child_process'
import { promisify } from 'node:util'
import { createHash } from 'node:crypto'
import { readFile, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { chromium } from 'playwright'
import { z } from 'zod'
import { openReviewedHost } from '../src/presentation/host.js'
import { auditReportSchema } from '../src/domain/audit.js'
import { fixturePath, fixtureRoot, serveQaFixture } from './fixture-server.js'
import { reserveReportDirectory } from './report-directory.js'

const execute = promisify(execFile)
const stage = z.enum(['before', 'after']).parse(process.argv[2])
const directory = await reserveReportDirectory('verification', process.argv[3] ?? 'lighthouse-2026-12-24', stage)
const original = await readFile(fixturePath)
const sourceHash = createHash('sha256').update(original).digest('hex')
await writeFile(resolve(directory, 'source.html'), original)
const server = await serveQaFixture()
let host: Awaited<ReturnType<typeof openReviewedHost>> | undefined
const reportSchema = z.object({
  lighthouseVersion: z.string(), fetchTime: z.string(), requestedUrl: z.string(), finalDisplayedUrl: z.string().optional(), userAgent: z.string(),
  runtimeError: z.unknown().optional(), runWarnings: z.array(z.unknown()).optional(), configSettings: z.record(z.string(), z.unknown()),
  categories: z.record(z.string(), z.object({ score: z.number().nullable() })),
  audits: z.record(z.string(), z.object({ score: z.number().nullable(), title: z.string(), scoreDisplayMode: z.string(), displayValue: z.string().optional() })),
})
try {
  host = await openReviewedHost({ roots: JSON.stringify({ qa: fixtureRoot }), routes: JSON.stringify({ qa: server.url }) })
  const audit = auditReportSchema.parse((await host.call('audit_wcag_route', { routeId: 'qa' })).structuredContent)
  await writeFile(resolve(directory, 'mcp-audit.json'), JSON.stringify(audit, null, 2) + '\n')
  const summaries = []
  for (const formFactor of ['mobile', 'desktop'] as const) {
    const args = ['node_modules/lighthouse/cli/index.js', server.url, '--quiet', '--output=json', '--output=html', `--output-path=${resolve(directory, formFactor)}`, '--only-categories=performance,accessibility,best-practices,seo', '--chrome-flags=--headless=new', '--no-enable-error-reporting', ...(formFactor === 'desktop' ? ['--preset=desktop'] : [])]
    const result = await execute(process.execPath, args, { windowsHide: true, timeout: 180000, maxBuffer: 8 * 1024 * 1024, env: { ...process.env, CHROME_PATH: chromium.executablePath() } })
    await writeFile(resolve(directory, `${formFactor}-command.json`), JSON.stringify({ executable: process.execPath, args, chromePath: chromium.executablePath(), stdout: result.stdout, stderr: result.stderr }, null, 2) + '\n')
    const report = reportSchema.parse(JSON.parse(await readFile(resolve(directory, `${formFactor}.report.json`), 'utf8')))
    if (report.runtimeError || report.requestedUrl !== server.url) throw new Error('Lighthouse did not complete the intended route.')
    summaries.push({ formFactor, sourceHash, lighthouseVersion: report.lighthouseVersion, fetchTime: report.fetchTime, url: report.requestedUrl, browser: report.userAgent, config: report.configSettings, warnings: report.runWarnings,
      scores: Object.fromEntries(Object.entries(report.categories).map(([id, category]) => [id, category.score === null ? null : Math.round(category.score * 100)])),
      nonPassing: Object.entries(report.audits).filter(([, value]) => value.score !== null && value.score < 1).map(([id, value]) => ({ id, ...value })) })
  }
  if (!original.equals(await readFile(fixturePath))) throw new Error('Fixture changed during measurement.')
  await writeFile(resolve(directory, 'summary.json'), JSON.stringify({ measuredAt: new Date().toISOString(), target: 'controlled static fixture; MCP service Lighthouse inapplicable', sourceHash, mcpViolations: audit.findings.filter((finding) => finding.status === 'violation'), runs: summaries }, null, 2) + '\n')
  process.stdout.write(JSON.stringify(summaries.map(({ formFactor, scores, nonPassing }) => ({ formFactor, scores, nonPassing })), null, 2) + '\n')
} finally { await host?.close(); await server.close() }

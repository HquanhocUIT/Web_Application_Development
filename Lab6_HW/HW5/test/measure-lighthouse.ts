import { execFile } from 'node:child_process'
import { promisify } from 'node:util'
import { createHash } from 'node:crypto'
import { readFile, writeFile, mkdtemp } from 'node:fs/promises'
import { resolve, join } from 'node:path'
import { tmpdir } from 'node:os'
import { gzipSync } from 'node:zlib'
import { chromium } from 'playwright'
import { z } from 'zod'
import { openReviewedHost } from '../src/presentation/host.js'
import { wcagToolOutput } from '../mcp-dev-agent/tools/auditWcag.js'
import { lighthouseRoot, lighthouseSource, serveLighthouseFixture } from './lighthouse-server.js'
import { reserveReportDirectory } from './report-directory.js'

const stage = z.enum(['before', 'after']).parse(process.argv[2])
const directory = await reserveReportDirectory('verification', process.argv[3] ?? 'lighthouse-2026-12-27', stage)
const temporary = await mkdtemp(join(tmpdir(), 'hw5-lighthouse-'))
const original = await readFile(lighthouseSource)
const sha = (bytes: Uint8Array) => createHash('sha256').update(bytes).digest('hex')
const sourceHash = sha(original); await writeFile(resolve(directory, 'source.html'), original)
const server = await serveLighthouseFixture()
let host: Awaited<ReturnType<typeof openReviewedHost>> | undefined
const schema = z.object({ lighthouseVersion: z.string(), fetchTime: z.string(), requestedUrl: z.string(), userAgent: z.string(),
  runtimeError: z.unknown().optional(), runWarnings: z.array(z.unknown()).optional(), configSettings: z.record(z.string(), z.unknown()),
  categories: z.record(z.string(), z.object({ score: z.number().nullable() })),
  audits: z.record(z.string(), z.object({ score: z.number().nullable(), title: z.string(), scoreDisplayMode: z.string(), numericValue: z.number().optional(), displayValue: z.string().optional() })),
})
try {
  host = await openReviewedHost({ roots: JSON.stringify({ qa: lighthouseRoot }), routes: JSON.stringify({ qa: server.url }) })
  const raw = await host.client.callTool({ name: 'audit_wcag_route', arguments: { url: server.url } })
  if (raw.isError) throw new Error('MCP audit did not succeed.')
  const audit = wcagToolOutput.parse(raw.structuredContent)
  if (audit.violationCount !== audit.violations.length) throw new Error('Invalid violation count.')
  await writeFile(resolve(directory, 'mcp-tool-result.json'), JSON.stringify(raw, null, 2) + '\n')
  const runs = []
  for (const formFactor of ['mobile', 'desktop'] as const) {
    const args = [resolve('node_modules/lighthouse/cli/index.js'), server.url, '--quiet', '--output=json', '--output=html', `--output-path=${join(temporary, formFactor)}`,
      '--only-categories=performance,accessibility,best-practices,seo', '--chrome-flags=--headless=new', '--no-enable-error-reporting', ...(formFactor === 'desktop' ? ['--preset=desktop'] : [])]
    const result = await promisify(execFile)(process.execPath, args, { windowsHide: true, timeout: 180000, maxBuffer: 8 * 1024 * 1024, env: { ...process.env, CHROME_PATH: chromium.executablePath() } })
    await writeFile(resolve(directory, `${formFactor}-command.json`), JSON.stringify({ executable: process.execPath, args, chromePath: chromium.executablePath(), stdout: result.stdout, stderr: result.stderr }, null, 2) + '\n')
    const json = await readFile(join(temporary, `${formFactor}.report.json`))
    const report = schema.parse(JSON.parse(json.toString('utf8')))
    if (report.runtimeError || report.requestedUrl !== server.url) throw new Error('Lighthouse did not complete the intended target.')
    const artifacts = []
    for (const extension of ['json', 'html']) {
      const name = `${formFactor}.report.${extension}`, rawBytes = await readFile(join(temporary, name)), compressed = gzipSync(rawBytes)
      await writeFile(resolve(directory, name + '.gz'), compressed)
      artifacts.push({ path: name + '.gz', rawSha256: sha(rawBytes), compressedSha256: sha(compressed), rawBytes: rawBytes.length })
    }
    const scores = Object.fromEntries(Object.entries(report.categories).map(([key, value]) => [key, value.score === null ? null : Math.round(value.score * 100)]))
    runs.push({ formFactor, sourceHash, lighthouseVersion: report.lighthouseVersion, fetchTime: report.fetchTime, url: report.requestedUrl, browser: report.userAgent, config: report.configSettings, warnings: report.runWarnings, scores, artifacts,
      nonPassing: Object.entries(report.audits).filter(([, value]) => value.score !== null && value.score < 1).map(([id, value]) => ({ id, ...value })) })
    process.stdout.write(JSON.stringify({ formFactor, scores }) + '\n')
  }
  if (!original.equals(await readFile(lighthouseSource))) throw new Error('Target changed during measurement.')
  await writeFile(resolve(directory, 'summary.json'), JSON.stringify({ measuredAt: new Date().toISOString(), node: process.version, stage, sourceHash, target: 'controlled static QA fixture only; Lighthouse is not applicable to the MCP service', mcpViolationCount: audit.violationCount, mcpReviews: audit.reviews, diagnostics: audit.diagnostics, temporaryRawReports: temporary, runs }, null, 2) + '\n')
} finally { await host?.close(); await server.close() }

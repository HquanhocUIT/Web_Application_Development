import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { execFileSync } from 'node:child_process'
import { setTimeout as delay } from 'node:timers/promises'
import { chromium, expect } from '@playwright/test'
import { z } from 'zod'
import { normalizeSnapshot, type Snapshot } from '../src/domain/contracts'
import { consecutiveLosses } from '../src/domain/streak'
import { startMonitoringServer } from '../tests/support/monitoring-server'
import { envelopeItems, vitalSamples } from '../tests/support/envelopes'

const run = z.string().regex(/^[a-z][a-z0-9-]{0,40}$/).parse(process.argv[2] ?? 'initial')
const directory = `verification/matchday/${run}`
await mkdir('verification/matchday', { recursive: true })
await mkdir(directory) // Refuse to overwrite evidence.
const phases = [
  { name: 'baseline', start: 0, end: 10, requestsPerSecond: 5 },
  { name: 'ramp', start: 10, end: 20, requestsPerSecond: 20 },
  { name: 'burst', start: 20, end: 35, requestsPerSecond: 80 },
  { name: 'rate-limit', start: 35, end: 40, requestsPerSecond: 20 },
  { name: 'recovery', start: 40, end: 80, requestsPerSecond: 10 },
] as const
const plan = { node: process.version, createdAt: new Date().toISOString(), source: execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim(),
  scope: 'Owned loopback server, original fictional replay, enabled native Sentry SDK, 100% trace sampling, local envelopes only', phases,
  concurrencyCap: 16, requestTimeoutMs: 3000, stopAfterMs: 80_000, maxRequests: 5000, maxRssBytes: 512 * 1024 * 1024,
  browserSessions: 1, interactionsEveryMs: 2000, budgets: { lcpMs: 2500, inpMs: 200, cls: 0.1 },
  limitations: 'One synthetic browser session, not field p75; HTTP generator throughput is not real supporter traffic.' }
await writeFile(`${directory}/plan.json`, JSON.stringify(plan, null, 2))
const base = normalizeSnapshot(JSON.parse(await readFile('public/demo/football.json', 'utf8')))
const started = Date.now()
const currentPhase = () => phases.find((p) => Date.now() - started < p.end * 1000) ?? phases[4]
let lastUiData: Snapshot | undefined
let uiRequests = 0
const host = await startMonitoringServer(4197, 'dist-monitoring', (load) => {
  if (!load) uiRequests++
  const phase = currentPhase()
  if (phase.name === 'rate-limit') return { status: 429, body: { error: 'Controlled matchday rate limit' }, retryAfter: '5' }
  const tick = Math.floor((Date.now() - started) / 5000)
  const data = structuredClone(base)
  data.version = 1000 + tick
  data.asOf = new Date(started + tick * 5000).toISOString()
  data.source = 'Controlled fictional matchday replay'
  data.matches = data.matches.map((match) => match.id === 'match-8' ? { ...match, revision: 1000 + tick, score: tick % 2 ? { home: 1, away: 1 } : { home: 2, away: 0 } } : match)
  if (!load) lastUiData = data
  return { status: 200, body: data, delayMs: phase.name === 'burst' ? 100 : 0 }
})
const requests: { phase: string; atMs: number; status: number; durationMs: number }[] = []
const pending = new Set<Promise<void>>()
let credit = 0
let maxConcurrent = 0
const timer = setInterval(() => {
  const phase = currentPhase()
  credit += phase.requestsPerSecond / 10
  while (credit >= 1 && pending.size < plan.concurrencyCap && requests.length < plan.maxRequests) {
    credit--
    const begin = performance.now(), atMs = Date.now() - started
    const task = fetch(`${host.origin}/demo/football.json`, { headers: { 'x-hw6-load': '1' }, signal: AbortSignal.timeout(plan.requestTimeoutMs) })
      .then(async (response) => { await response.arrayBuffer(); requests.push({ phase: phase.name, atMs, status: response.status, durationMs: performance.now() - begin }) })
      .catch(() => { requests.push({ phase: phase.name, atMs, status: 0, durationMs: performance.now() - begin }) })
      .finally(() => { pending.delete(task) })
    pending.add(task)
    maxConcurrent = Math.max(maxConcurrent, pending.size)
  }
}, 100)
const browser = await chromium.launch({ headless: true })
const diagnostics: { kind: string; text: string; expectedRateLimit: boolean }[] = []
const checks: { atMs: number; phase: string; expected: number; uiRequests: number }[] = []
const heap: { atMs: number; usedSize: number }[] = []
let errorTriggered = false
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } })
  page.on('console', (message) => { if (['warning', 'error'].includes(message.type())) diagnostics.push({ kind: message.type(), text: message.text(), expectedRateLimit: message.text().includes('429') }) })
  page.on('pageerror', (error) => diagnostics.push({ kind: 'pageerror', text: error.message, expectedRateLimit: false }))
  await page.addInitScript(() => {
    new PerformanceObserver((list) => { const entry = list.getEntries().at(-1); if (entry) document.documentElement.dataset.verificationLcp = String(entry.startTime) }).observe({ type: 'largest-contentful-paint', buffered: true })
  })
  await page.goto(host.origin)
  await page.waitForFunction(() => Number(document.documentElement.dataset.verificationLcp) > 0)
  const cdp = await page.context().newCDPSession(page)
  while (Date.now() - started < plan.stopAfterMs) {
    if (process.memoryUsage().rss > plan.maxRssBytes) throw new Error('RSS stop condition reached')
    const phase = currentPhase()
    await page.getByRole('button', { name: /Still here\. Still singing\./ }).click()
    await page.getByRole('dialog').getByRole('button', { name: 'Next story' }).click()
    await page.keyboard.press('Escape')
    await page.getByRole('button', { name: 'Refresh football data' }).click()
    if (lastUiData) {
      const expected = consecutiveLosses(lastUiData).count
      await expect(page.getByTestId('streak-count')).toHaveText(String(expected))
      checks.push({ atMs: Date.now() - started, phase: phase.name, expected, uiRequests })
    }
    if (phase.name === 'burst' && !errorTriggered) {
      await page.evaluate(() => { window.dispatchEvent(new ErrorEvent('error', { message: 'Controlled spike error', error: new Error('Controlled spike error secret=local-only') })) })
      errorTriggered = true
    }
    const memory: unknown = await cdp.send('Runtime.getHeapUsage')
    const parsed = z.object({ usedSize: z.number() }).parse(memory)
    heap.push({ atMs: Date.now() - started, usedSize: parsed.usedSize })
    await delay(plan.interactionsEveryMs)
  }
  clearInterval(timer)
  await Promise.allSettled(pending)
  await page.goto('about:blank')
  for (let i = 0; i < 40; i++) {
    if (new Set(vitalSamples(envelopeItems(host.envelopes)).map((m) => m.name)).size === 3) break
    await delay(250)
  }
  const samples = vitalSamples(envelopeItems(host.envelopes))
  const metrics = Object.fromEntries(['lcp', 'inp', 'cls'].map((name) => [name, samples.filter((m) => m.name === name).at(-1)?.value ?? null]))
  const errorEvents = envelopeItems(host.envelopes).filter((item) => item && typeof item === 'object' && 'exception' in item).length
  const summary = { completedAt: new Date().toISOString(), elapsedMs: Date.now() - started, browser: browser.version(), requests: requests.length, maxConcurrent, uiRequests, checks: checks.length,
    errorTriggered, capturedRuntimeErrorEvents: errorEvents, metrics, metricSampleCounts: Object.fromEntries(['lcp', 'inp', 'cls'].map((name) => [name, samples.filter((m) => m.name === name).length])),
    budgetsMet: { lcp: typeof metrics.lcp === 'number' && metrics.lcp < 2500, inp: typeof metrics.inp === 'number' && metrics.inp < 200, cls: typeof metrics.cls === 'number' && metrics.cls < 0.1 },
    envelopes: host.envelopes.length, diagnostics, heap, perPhase: phases.map((phase) => {
      const list = requests.filter((r) => r.phase === phase.name)
      const sorted = list.map((r) => r.durationMs).sort((a, b) => a - b)
      return { phase: phase.name, requests: list.length, statusCounts: Object.fromEntries([...new Set(list.map((r) => r.status))].map((status) => [status, list.filter((r) => r.status === status).length])), p95RequestMs: sorted[Math.floor(sorted.length * 0.95)] ?? null }
    }), limitation: plan.limitations }
  await writeFile(`${directory}/summary.json`, JSON.stringify(summary, null, 2))
  await writeFile(`${directory}/requests.json`, JSON.stringify(requests, null, 2))
  await writeFile(`${directory}/checks.json`, JSON.stringify(checks, null, 2))
  await writeFile(`${directory}/envelopes.json`, JSON.stringify(host.envelopes, null, 2))
  console.info(JSON.stringify({ directory, requests: requests.length, metrics, budgetsMet: summary.budgetsMet, errorEvents, maxConcurrent }))
  if (!Object.values(summary.budgetsMet).every(Boolean) || !errorEvents || samples.length < 3 || diagnostics.some((d) => !d.expectedRateLimit) || !checks.some((c) => c.atMs > 70_000)) throw new Error('Controlled spike acceptance failed; inspect actual summary.')
} catch (error) {
  const failure = error instanceof Error ? error.message : 'Unknown spike failure'
  await writeFile(`${directory}/failure.json`, JSON.stringify({ failure, requests: requests.length, checks, diagnostics }, null, 2))
  throw error
} finally {
  clearInterval(timer)
  await Promise.allSettled(pending)
  await browser.close()
  await host.close()
}

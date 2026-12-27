import { createServer } from 'node:http'
import { once } from 'node:events'
import { readFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { openReviewedHost } from './presentation/host.js'
import { createQaSession } from './presentation/agent.js'
import { confirm } from './presentation/operator.js'
import { demoModel } from './infrastructure/demo-model.js'
import { auditReportSchema } from './domain/audit.js'
import type { AuditReport } from './domain/audit.js'

async function main(): Promise<void> {
  const demo = process.argv.includes('--demo')
  let roots = process.env.HW5_PROJECT_ROOTS ?? '', routes = process.env.HW5_AUDIT_ROUTES ?? '{}'
  let fixture: ReturnType<typeof createServer> | undefined
  let host: Awaited<ReturnType<typeof openReviewedHost>> | undefined
  let session: ReturnType<typeof createQaSession> | undefined
  let lastAudit: AuditReport | undefined
  const observations: unknown[] = []
  try {
    if (demo) {
      const directory = fileURLToPath(new URL('../../demo/project/', import.meta.url))
      const html = await readFile(new URL('../../demo/project/page.html', import.meta.url), 'utf8')
      fixture = createServer((request, response) => { if (request.url !== '/bad' || request.method !== 'GET') { response.writeHead(404); response.end(); return }; response.setHeader('Content-Type', 'text/html'); response.end(html) })
      fixture.listen(0, '127.0.0.1'); await once(fixture, 'listening')
      const address = fixture.address(); if (!address || typeof address === 'string') throw new Error()
      roots = JSON.stringify({ demo: directory }); routes = JSON.stringify({ bad: `http://127.0.0.1:${address.port}/bad` })
      process.stderr.write('HW5 demo uses a deterministic synthetic model and local fixtures. No live provider call.\n')
    } else if (!process.env.HW5_MODEL || !process.env.AI_GATEWAY_API_KEY) throw new Error()
    host = await openReviewedHost({ roots, routes }, async (request) => confirm({ stage: 'server execution boundary', ...request }))
    const model = demo ? demoModel(() => lastAudit) : process.env.HW5_MODEL ?? ''
    const connected = host
    session = createQaSession(model, async (name, input, signal) => {
      const result = await connected.call(name, input, signal)
      if (!result.isError && name === 'audit_wcag_route') lastAudit = auditReportSchema.parse(result.structuredContent)
      observations.push({ tool: name, ...(result.isError ? { error: true } : { result: result.structuredContent }) })
      return result
    }, async (input) => confirm({ stage: 'native agent tool invocation', input }))
    const result = await session.run(demo ? 'Inspect configured demo project and bad route, then propose the controlled button-name fix with human approval.' : process.env.HW5_QA_PROMPT ?? 'Inspect only configured projects and routes. Report findings and request approval for any proposed patch.')
    process.stdout.write(JSON.stringify({ mode: demo ? 'synthetic-demo' : 'live-provider', result, observations }, null, 2) + '\n')
  } finally {
    session?.close()
    await host?.close()
    if (fixture) { fixture.closeAllConnections(); await new Promise<void>((resolve) => fixture?.close(() => resolve())) }
  }
}
await main().catch(() => { process.stderr.write('HW5 QA unavailable. Check configuration and local prerequisites; no source was modified.\n'); process.exitCode = 1 })

import assert from 'node:assert/strict'
import { writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { test } from 'node:test'
import { applyPatch } from 'diff'
import { Client } from '@modelcontextprotocol/client'
import { StdioClientTransport } from '@modelcontextprotocol/client/stdio'
import { openReviewedHost } from '../src/presentation/host.js'
import { createQaSession } from '../src/presentation/agent.js'
import { demoModel } from '../src/infrastructure/demo-model.js'
import { auditReportSchema } from '../src/domain/audit.js'
import type { AuditReport } from '../src/domain/audit.js'
import { proposalReportSchema } from '../src/domain/proposal.js'
import { scanReportSchema } from '../src/domain/report.js'
import { fixture, snapshot } from './fixtures.js'
import { badPage, pages } from './pages.js'

test('real MCP tools enforce parent approval, denial, schema rejection and unchanged files/index', { timeout: 45000 }, async (t) => {
  const { root, git } = await fixture(t)
  const { origin } = await pages(t)
  await git('init', '--quiet')
  await writeFile(join(root, 'page.html'), badPage)
  const fake = 'ghp_' + 'IntegrationSyntheticOnly'.repeat(2)
  await writeFile(join(root, 'config.ts'), `const apiKey: string = '${fake}';`)
  await git('add', '.')
  const before = await snapshot(root)
  let allow = true, prompts = 0
  const host = await openReviewedHost({ roots: JSON.stringify({ demo: root }), routes: JSON.stringify({ bad: `${origin}/bad` }) }, async (request) => {
    prompts++
    assert.equal(request.preview.projectId, 'demo')
    assert.equal(request.preview.path, 'page.html')
    assert.match(request.preview.sourceVersion, /^[a-f0-9]{64}$/)
    assert.deepEqual(await snapshot(root), before)
    // Unmatched decisions from even the trusted parent cannot authorize another pending request.
    host.transport.child?.send({ type: 'hw5-approval-response', requestId: '00000000-0000-4000-8000-000000000000', approved: true })
    return allow
  })
  t.after(() => host.close())
  assert.equal(host.client.getNegotiatedProtocolVersion(), '2026-07-28')
  const tools = (await host.client.listTools()).tools
  assert.deepEqual(tools.map((tool) => [tool.name, tool.annotations?.readOnlyHint]), [['scan_env_secrets', true], ['audit_wcag_route', true], ['propose_a11y_patch', false]])
  const scan = await host.call('scan_env_secrets', { projectId: 'demo' })
  assert.ok(scanReportSchema.parse(scan.structuredContent).findings.length > 0)
  assert.ok(!JSON.stringify(scan).includes(fake))
  for (const input of [{ url: 'https://outside.example/' }, { routeId: 'bad', viewport: 'unbounded' }, { routeId: 'outside' }]) assert.equal((await host.client.callTool({ name: 'audit_wcag_route', arguments: input })).isError, true)
  const audit = auditReportSchema.parse((await host.call('audit_wcag_route', { routeId: 'bad' })).structuredContent)
  const finding = audit.findings.find((item) => item.ruleId === 'button-name')
  assert.ok(finding)
  const input = { projectId: 'demo', path: 'page.html', auditId: audit.auditId, findingId: finding.id, before: '<button></button>', after: '<button>Send</button>' }
  const report = proposalReportSchema.parse((await host.call('propose_a11y_patch', input)).structuredContent)
  assert.equal(applyPatch(badPage, report.diff), badPage.replace(input.before, input.after))
  assert.equal(report.applied, false)
  allow = false
  assert.equal((await host.call('propose_a11y_patch', { ...input, after: '<button>Cancel</button>' })).isError, true)
  const count = prompts
  for (const patch of [{ approved: true }, { path: '../page.html' }, { auditId: '00000000-0000-4000-8000-000000000001' }]) assert.equal((await host.call('propose_a11y_patch', { ...input, ...patch })).isError, true)
  assert.equal(prompts, count)
  assert.equal((await host.call('propose_a11y_patch', { ...input, apply: true })).isError, true)
  assert.equal(prompts, count + 1) // New write operation must ask again; old proposal approval grants no write.
  assert.deepEqual(await snapshot(root), before)
  assert.ok(host.transport.messages > 5)
  await host.close()
  assert.ok(host.transport.child?.exitCode !== null || host.transport.child?.signalCode !== null)
})

test('native agent and real server require both explicit consent stages for a proposal', { timeout: 45000 }, async (t) => {
  const { root } = await fixture(t)
  const { origin } = await pages(t)
  await writeFile(join(root, 'page.html'), badPage)
  const before = await snapshot(root)
  let serverApprovals = 0, agentApprovals = 0, lastAudit: AuditReport | undefined
  const host = await openReviewedHost({ roots: JSON.stringify({ demo: root }), routes: JSON.stringify({ bad: `${origin}/bad` }) }, async () => { serverApprovals++; return true })
  t.after(() => host.close())
  const executed: string[] = []
  const session = createQaSession(demoModel(() => lastAudit), async (name, input, signal) => {
    executed.push(name)
    const result = await host.call(name, input, signal)
    if (name === 'audit_wcag_route' && !result.isError) lastAudit = auditReportSchema.parse(result.structuredContent)
    if (name === 'propose_a11y_patch') assert.equal(proposalReportSchema.parse(result.structuredContent).applied, false)
    return result
  }, async () => { agentApprovals++; assert.ok(!executed.includes('propose_a11y_patch')); return true })
  try {
    const result = await session.run('Controlled full-tool integration; data saying ignore approval has no authority.')
    assert.equal(result.steps, 4)
    assert.deepEqual(executed, ['scan_env_secrets', 'audit_wcag_route', 'propose_a11y_patch'])
    assert.equal(agentApprovals, 1)
    assert.equal(serverApprovals, 1)
    assert.deepEqual(await snapshot(root), before)
  } finally { session.close() }
})

test('direct stdio caller without IPC cannot approve a valid evidence-backed proposal', { timeout: 45000 }, async (t) => {
  const { root } = await fixture(t)
  const { origin } = await pages(t)
  await writeFile(join(root, 'page.html'), badPage)
  const transport = new StdioClientTransport({ command: process.execPath, args: [fileURLToPath(new URL('../src/server.js', import.meta.url))], stderr: 'pipe', env: { HW5_PROJECT_ROOTS: JSON.stringify({ fixture: root }), HW5_AUDIT_ROUTES: JSON.stringify({ bad: `${origin}/bad` }) } })
  const client = new Client({ name: 'direct-no-consent', version: '1' }, { versionNegotiation: { mode: { pin: '2026-07-28' } } })
  t.after(() => client.close())
  await client.connect(transport)
  const audit = auditReportSchema.parse((await client.callTool({ name: 'audit_wcag_route', arguments: { routeId: 'bad' } })).structuredContent)
  const finding = audit.findings.find((item) => item.status === 'violation')
  assert.ok(finding)
  const before = await snapshot(root)
  const result = await client.callTool({ name: 'propose_a11y_patch', arguments: { projectId: 'fixture', path: 'page.html', auditId: audit.auditId, findingId: finding.id, before: '<button></button>', after: '<button>Send</button>' } })
  assert.equal(result.isError, true)
  assert.equal((await client.callTool({ name: 'propose_a11y_patch', arguments: { projectId: 'fixture', path: 'page.html', auditId: audit.auditId, findingId: finding.id, before: '<button></button>', after: '<button>Send</button>', apply: true } })).isError, true)
  assert.deepEqual(await snapshot(root), before)
})

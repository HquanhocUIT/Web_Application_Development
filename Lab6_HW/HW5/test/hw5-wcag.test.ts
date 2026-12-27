import assert from 'node:assert/strict'
import { test } from 'node:test'
import { openReviewedHost } from '../src/presentation/host.js'
import { fixture, snapshot } from './fixtures.js'
import { pages } from './pages.js'
import { wcagToolInput, wcagToolOutput, parseA11ySnapshot } from '../mcp-dev-agent/tools/auditWcag.js'

test('HW5 parser retains structure, suppresses page names/values and validates URL shape', () => {
  assert.deepEqual(parseA11ySnapshot('- heading "Private text" [level=3]\n- button\n- textbox "token=private"'), [
    { role: 'heading', named: true, level: 3 }, { role: 'button', named: false }, { role: 'textbox', named: true },
  ])
  assert.equal(wcagToolInput.safeParse({ url: 'not a URL' }).success, false)
  assert.equal(wcagToolInput.safeParse({ url: 'http://127.0.0.1/', routeId: 'bad' }).success, false)
  assert.equal(wcagToolInput.safeParse({}).success, false)
})
test('HW5 exact URL tool reports named counts, labels and heading review over real MCP/Chromium', { timeout: 45000 }, async (t) => {
  const { root } = await fixture(t), { origin } = await pages(t)
  const before = await snapshot(root)
  const host = await openReviewedHost({ roots: JSON.stringify({ fixture: root }), routes: JSON.stringify({ bad: `${origin}/bad`, good: `${origin}/good` }) })
  t.after(() => host.close())
  const tools = await host.client.listTools()
  assert.equal(tools.tools.find((tool) => tool.name === 'audit_wcag_route')?.annotations?.readOnlyHint, true)
  const raw = await host.client.callTool({ name: 'audit_wcag_route', arguments: { url: `${origin}/bad` } })
  assert.notEqual(raw.isError, true)
  assert.equal(raw.content?.[0]?.type, 'text')
  const report = wcagToolOutput.parse(raw.structuredContent)
  assert.equal(report.violationCount, report.violations.length)
  assert.ok(report.violationCount > 0)
  assert.ok(report.findings.some((finding) => finding.ruleId === 'accessible-name'))
  assert.ok(report.reviews.some((finding) => finding.ruleId === 'heading-order'))
  const good = wcagToolOutput.parse((await host.client.callTool({ name: 'audit_wcag_route', arguments: { url: `${origin}/good` } })).structuredContent)
  assert.equal(good.violationCount, 0)
  for (const url of ['https://example.com/', `${origin}/unconfigured`, `${origin}/bad?secret=value`, 'javascript:alert(1)']) {
    assert.equal((await host.client.callTool({ name: 'audit_wcag_route', arguments: { url } })).isError, true)
  }
  assert.deepEqual(await snapshot(root), before)
})

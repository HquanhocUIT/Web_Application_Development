import assert from 'node:assert/strict'
import { test } from 'node:test'
import { readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { execFile } from 'node:child_process'
import { promisify } from 'node:util'
import { fileURLToPath } from 'node:url'
import { fixture } from './fixtures.js'
import { pages } from './pages.js'
import { openReviewedHost } from '../src/presentation/host.js'
import { createQaSession } from '../src/presentation/agent.js'
import { auditReportSchema } from '../src/domain/audit.js'
import { modelCalling } from './model.js'

test('HW5 actual MCP JSX application requires both native invocation and server execution approval', { timeout: 90000 }, async (t) => {
  const { root } = await fixture(t), { origin } = await pages(t)
  const path = join(root, 'Button.tsx'), original = 'export const Button = () => <button />;\n'
  for (const [nativeAllow, serverAllow] of [[false, true], [true, false], [true, true]]) {
    await writeFile(path, original)
    let nativePrompts = 0, serverPrompts = 0, invoked = 0
    const host = await openReviewedHost({ roots: JSON.stringify({ fixture: root }), routes: JSON.stringify({ bad: `${origin}/bad` }) }, async (request) => {
      serverPrompts++; assert.equal(nativePrompts, 1); assert.equal(request.preview.apply, true); assert.equal(await readFile(path, 'utf8'), original); return serverAllow === true
    })
    let session: ReturnType<typeof createQaSession> | undefined
    try {
      const audit = auditReportSchema.parse((await host.call('audit_wcag_route', { url: `${origin}/bad` })).structuredContent)
      const finding = audit.findings.find((entry) => entry.status === 'violation'); assert.ok(finding)
      const input = { projectId: 'fixture', path: 'Button.tsx', auditId: audit.auditId, findingId: finding.id, before: '<button />', after: '<button aria-label="Send" />', apply: true }
      session = createQaSession(modelCalling('propose_a11y_patch', input), async (name, args, signal) => { invoked++; return host.call(name, args, signal) }, async (preview) => { nativePrompts++; assert.equal(invoked, 0); assert.equal(preview.apply, true); return nativeAllow === true })
      const result = await session.run('Controlled approved JSX modification test; never infer consent.')
      assert.equal(result.steps, 2); assert.equal(nativePrompts, 1); assert.equal(invoked, nativeAllow ? 1 : 0); assert.equal(serverPrompts, nativeAllow ? 1 : 0)
      assert.equal(await readFile(path, 'utf8'), nativeAllow && serverAllow ? original.replace(input.before, input.after) : original)
    } finally { session?.close(); await host.close() }
  }
})
test('HW5 direct human CLI refuses a source write without interactive approval', { timeout: 45000 }, async (t) => {
  const { root } = await fixture(t), { origin } = await pages(t)
  const source = '<button></button>', path = join(root, 'page.html'); await writeFile(path, source)
  const input = join(root, 'request.json')
  await writeFile(input, JSON.stringify({ projectId: 'fixture', path: 'page.html', routeId: 'bad', before: source, after: '<button>Send</button>', apply: true }))
  const result = await promisify(execFile)(process.execPath, [fileURLToPath(new URL('../src/review-patch.js', import.meta.url)), '--request', input], { windowsHide: true, timeout: 35000, env: { ...process.env, HW5_PROJECT_ROOTS: JSON.stringify({ fixture: root }), HW5_AUDIT_ROUTES: JSON.stringify({ bad: `${origin}/bad` }) } })
  assert.deepEqual(JSON.parse(result.stdout), { invoked: false, approved: false }); assert.equal(await readFile(path, 'utf8'), source)
})

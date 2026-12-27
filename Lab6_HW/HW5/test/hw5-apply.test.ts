import assert from 'node:assert/strict'
import { test } from 'node:test'
import { readFile, writeFile, symlink, link } from 'node:fs/promises'
import { join } from 'node:path'
import { applyPatch } from 'diff'
import { fixture, snapshot } from './fixtures.js'
import { AuditStore } from '../src/application/audit.js'
import { ApprovalGate } from '../src/domain/approval.js'
import { createProposer } from '../src/application/propose.js'
import { proposalInputSchema } from '../src/domain/proposal.js'
import { readScoped, segments } from '../src/infrastructure/files.js'
import { unifiedDiff, unsafeSource } from '../src/infrastructure/patch.js'
import { applyScoped } from '../src/infrastructure/write.js'
import { refactorSource } from '../src/infrastructure/refactor.js'
import { confirm } from '../src/presentation/operator.js'
const auditId = '00000000-0000-4000-8000-000000000005'
function evidence() {
  const store = new AuditStore()
  store.put({ auditId, routeId: 'fixture', viewport: 'desktop', tree: [], findings: [{ id: 'finding-1', ruleId: 'button-name', criterion: ['4.1.2'], status: 'violation', engine: 'axe', location: 'axe:1', summary: 'Button needs a name.' }], diagnostics: { blockedRequests: 0, consoleIssues: 0, horizontalOverflow: false, truncated: false }, limitations: [] })
  return store
}
const ports = { read: readScoped, segments, unsafe: unsafeSource, diff: unifiedDiff, refactor: refactorSource, apply: applyScoped }
const input = proposalInputSchema.parse({ projectId: 'fixture', path: 'Button.tsx', auditId, findingId: 'finding-1', before: '<button />', after: '<button aria-label="Send message" />' })
const original = 'export const Button = () => <button />;\n'
test('HW5 approved JSX proposal is read-only by default; apply mode is explicitly bound and writes exact diff', async (t) => {
  const { root } = await fixture(t); const path = join(root, input.path); await writeFile(path, original)
  let prompts = 0, effects = 0
  const create = createProposer(new Map([['fixture', root]]), evidence(), new ApprovalGate(async (request) => {
    prompts++; assert.equal(effects, 0); assert.equal(request.preview.apply === true, prompts === 2); return true
  }), { ...ports, apply: async (...args) => { effects++; return applyScoped(...args) } })
  const before = await snapshot(root), proposed = await create(input)
  assert.equal(proposed.applied, false); assert.deepEqual(await snapshot(root), before)
  const applied = await create({ ...input, apply: true })
  assert.equal(applied.applied, true); assert.equal(prompts, 2); assert.equal(effects, 1)
  assert.equal(await readFile(path, 'utf8'), applyPatch(original, applied.diff))
  assert.equal(await readFile(path, 'utf8'), original.replace(input.before, input.after))
})
test('HW5 denial/missing channel/stale source/unsafe paths never apply changes', async (t) => {
  const { root } = await fixture(t); const path = join(root, input.path); await writeFile(path, original)
  const roots = new Map([['fixture', root]])
  for (const gate of [new ApprovalGate(), new ApprovalGate(async () => false)]) {
    const before = await snapshot(root)
    await assert.rejects(createProposer(roots, evidence(), gate, ports)({ ...input, apply: true }))
    assert.deepEqual(await snapshot(root), before)
  }
  const stale = createProposer(roots, evidence(), new ApprovalGate(async () => { await writeFile(path, original + '// external change\n'); return true }), ports)
  await assert.rejects(stale({ ...input, apply: true })); assert.equal(await readFile(path, 'utf8'), original + '// external change\n')
  await writeFile(path, original)
  const approved = createProposer(roots, evidence(), new ApprovalGate(async () => true), ports)
  const before = await snapshot(root)
  for (const patch of [{ path: '../Button.tsx' }, { projectId: 'outside' }, { path: '.env' }, { approved: true }, { after: '<button>' }]) {
    await assert.rejects(approved({ ...input, apply: true, ...patch }))
  }
  assert.deepEqual(await snapshot(root), before)
})
test('HW5 scoped writer rejects stale/link targets and JSX refactor rejects non-node or malformed replacements', async (t) => {
  const { root } = await fixture(t); await writeFile(join(root, 'Button.tsx'), original)
  await symlink(root, join(root, 'alias'), process.platform === 'win32' ? 'junction' : 'dir')
  await assert.rejects(applyScoped(root, 'alias/Button.tsx', original, 'changed'))
  await assert.rejects(applyScoped(root, '../outside.tsx', original, 'changed'))
  await assert.rejects(applyScoped(root, 'Button.tsx', 'stale', 'changed'))
  assert.throws(() => refactorSource('Button.tsx', original, 'button', 'div'))
  assert.throws(() => refactorSource('Button.tsx', original, '<button />', '<button>'))
  await link(join(root, 'Button.tsx'), join(root, 'hardlink.tsx'))
  await assert.rejects(applyScoped(root, 'hardlink.tsx', original, 'changed'))
  assert.equal(await readFile(join(root, 'Button.tsx'), 'utf8'), original)
})
test('HW5 human prompt explicitly distinguishes source apply from proposal-only', async () => {
  let displayed = ''
  const allowed = await confirm({ preview: { apply: true, path: 'Button.tsx', before: input.before, after: input.after } }, { interactive: true, question: async (prompt) => { displayed = prompt; return `APPROVE ${/Type APPROVE ([a-f0-9-]+)/.exec(prompt)?.[1]}` } })
  assert.equal(allowed, true); assert.match(displayed, /APPROVE SOURCE MODIFICATION/); assert.doesNotMatch(displayed, /No source will be written/)
})
test('HW5 approved replacement preserves the original UTF8 BOM and CRLF outside the JSX edit', async (t) => {
  const { root } = await fixture(t), path = join(root, input.path)
  const source = '\ufeffexport const Button = () => <button />;\r\n'
  await writeFile(path, source, 'utf8')
  const proposer = createProposer(new Map([['fixture', root]]), evidence(), new ApprovalGate(async () => true), ports)
  await proposer({ ...input, apply: true })
  assert.equal(await readFile(path, 'utf8'), source.replace(input.before, input.after))
})
test('HW5 concurrent aliases cannot both replace the same approved source', async (t) => {
  const { root } = await fixture(t); await writeFile(join(root, input.path), original)
  const alias = process.platform === 'win32' ? input.path.toLowerCase() : input.path
  const results = await Promise.allSettled([applyScoped(root, input.path, original, 'first'), applyScoped(root, alias, original, 'second')])
  assert.equal(results.filter((entry) => entry.status === 'fulfilled').length, 1)
})

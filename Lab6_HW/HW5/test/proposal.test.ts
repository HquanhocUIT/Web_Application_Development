import assert from 'node:assert/strict'
import { readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { test } from 'node:test'
import { applyPatch } from 'diff'
import { AuditStore } from '../src/application/audit.js'
import { ApprovalGate } from '../src/domain/approval.js'
import { createProposer } from '../src/application/propose.js'
import { readScoped, segments } from '../src/infrastructure/files.js'
import { unifiedDiff, unsafeSource } from '../src/infrastructure/patch.js'
import { fixture, snapshot } from './fixtures.js'
import { proposalInputSchema } from '../src/domain/proposal.js'

test('approved proposals produce exact unified diffs and never alter files or Git', async (t) => {
  const { root } = await fixture(t)
  const source = '<main>\r\n<button></button>\r\n</main>\r\n'
  await writeFile(join(root, 'page.html'), source)
  const store = new AuditStore()
  const auditId = '00000000-0000-4000-8000-000000000000'
  store.put({ auditId, routeId: 'bad', viewport: 'desktop', tree: [], findings: [{ id: 'finding-1', ruleId: 'button-name', criterion: ['4.1.2'], status: 'violation', engine: 'axe', location: 'axe:1', summary: 'Button needs a name.' }], diagnostics: { blockedRequests: 0, consoleIssues: 0, horizontalOverflow: false, truncated: false }, limitations: [] })
  const input = proposalInputSchema.parse({ projectId: 'fixture', path: 'page.html', auditId, findingId: 'finding-1', before: '<button></button>', after: '<button>Send</button>' })
  const ports = { read: readScoped, segments, unsafe: unsafeSource, diff: unifiedDiff }
  const create = (gate: ApprovalGate) => createProposer(new Map([['fixture', root]]), store, gate, ports)
  const before = await snapshot(root)
  let approvals = 0
  const report = await create(new ApprovalGate(async (request) => { approvals++; assert.equal(request.preview.path, 'page.html'); return true }))(input)
  assert.equal(report.applied, false)
  assert.equal(approvals, 1)
  assert.equal(applyPatch(source, report.diff), source.replace(input.before, input.after))
  assert.deepEqual(await snapshot(root), before)
  await assert.rejects(create(new ApprovalGate())(input))
  await assert.rejects(create(new ApprovalGate(async () => false))(input))
  await assert.rejects(create(new ApprovalGate(async () => { await writeFile(join(root, 'page.html'), source + 'changed'); return true }))(input))
  await writeFile(join(root, 'page.html'), source)
  const approved = create(new ApprovalGate(async () => true))
  for (const patch of [{ path: '../page.html' }, { path: '.env' }, { after: input.before }, { auditId: '00000000-0000-4000-8000-000000000001' }, { before: 'missing' }]) await assert.rejects(approved({ ...input, ...patch }))
  assert.ok(!proposalInputSchema.safeParse({ ...input, approved: true }).success)
  await writeFile(join(root, 'page.html'), source + `\nconst apiKey = 'ghp_${'SyntheticOnly'.repeat(3)}';`)
  await assert.rejects(approved(input))
  assert.ok((await readFile(join(root, 'page.html'), 'utf8')).includes('apiKey'))
})

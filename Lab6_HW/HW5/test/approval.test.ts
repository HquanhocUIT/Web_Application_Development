import assert from 'node:assert/strict'
import { test } from 'node:test'
import { ApprovalGate } from '../src/domain/approval.js'
import { ipcApproval } from '../src/infrastructure/approval-ipc.js'

const preview = { projectId: 'fixture', path: 'page.html', auditId: '00000000-0000-4000-8000-000000000000', findingId: 'finding-1', sourceVersion: 'a'.repeat(64), before: '<button></button>', after: '<button>Send</button>' }

test('approval precedes effect, binds source, expires and is single use', async () => {
  let invoked = 0, approved = false
  let now = 0
  const gate = new ApprovalGate(async () => { assert.equal(invoked, 0); return approved }, 1000, () => now)
  await assert.rejects(gate.authorize(preview, async () => preview.sourceVersion))
  assert.equal(invoked, 0)
  approved = true
  const fresh = new ApprovalGate(async () => approved, 1000, () => now)
  const permit = await fresh.authorize(preview, async () => preview.sourceVersion)
  assert.equal(invoked, 0)
  await permit.run(async () => { invoked++ })
  await assert.rejects(permit.run(async () => { invoked++ }))
  assert.equal(invoked, 1)
  const stale = await fresh.authorize(preview, async () => 'b'.repeat(64))
  await assert.rejects(stale.run(async () => { invoked++ }))
  const expired = await fresh.authorize(preview, async () => preview.sourceVersion)
  now = 1001
  await assert.rejects(expired.run(async () => { invoked++ }))
  assert.equal(invoked, 1)
})

test('headless/missing channel, denial replay, cancellation and channel errors fail closed', async () => {
  let prompts = 0
  const gate = new ApprovalGate(async () => { prompts++; return false })
  for (let i = 0; i < 2; i++) await assert.rejects(gate.authorize(preview, async () => preview.sourceVersion))
  assert.equal(prompts, 1)
  await assert.rejects(new ApprovalGate().authorize(preview, async () => preview.sourceVersion))
  await assert.rejects(new ApprovalGate(async () => { throw new Error('private error') }).authorize(preview, async () => preview.sourceVersion))
  await assert.rejects(new ApprovalGate(async () => true).authorize(preview, async () => preview.sourceVersion, AbortSignal.abort()))
  const ipc = ipcApproval(5)
  try { assert.equal(await ipc.ask({ type: 'hw5-approval-request', requestId: preview.auditId, preview }), false) }
  finally { ipc.close() }
})

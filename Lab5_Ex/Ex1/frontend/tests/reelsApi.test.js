import assert from 'node:assert/strict'
import test from 'node:test'
import { fetchReels, sendEndorsement } from '../src/api/reels.js'

test('loads reels from the versioned API and passes the abort signal', async () => {
  const calls = []
  const signal = { aborted: false }
  const reels = [{ _id: 'one', endorsements: 2 }]
  const result = await fetchReels(async (...args) => {
    calls.push(args)
    return { ok: true, json: async () => reels }
  }, signal)

  assert.deepEqual(calls, [['/api/v2/reels', { signal }]])
  assert.deepEqual(result, reels)
})

test('reports failed list responses and invalid payloads', async () => {
  await assert.rejects(
    fetchReels(async () => ({ ok: false, status: 503 })),
    /Reels request failed \(503\)/,
  )
  await assert.rejects(
    fetchReels(async () => ({ ok: true, json: async () => ({ reels: [] }) })),
    /invalid response/,
  )
})

test('sends a PATCH request and returns the server response', async () => {
  const updatedReel = { _id: 'reel-1', endorsements: 9 }
  const calls = []
  const result = await sendEndorsement('reel-1', async (...args) => {
    calls.push(args)
    return { ok: true, json: async () => updatedReel }
  })

  assert.deepEqual(calls, [['/api/v2/reels/reel-1/endorse', { method: 'PATCH' }]])
  assert.deepEqual(result, updatedReel)
})

test('encodes reel IDs and reports failed endorse responses', async () => {
  let requestedUrl = ''
  await assert.rejects(sendEndorsement('unsafe/id', async (url) => {
    requestedUrl = url
    return { ok: false, status: 404 }
  }), /Endorse request failed \(404\)/)

  assert.equal(requestedUrl, '/api/v2/reels/unsafe%2Fid/endorse')
})

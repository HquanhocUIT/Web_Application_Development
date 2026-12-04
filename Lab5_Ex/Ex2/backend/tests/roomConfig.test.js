import test from 'node:test'
import assert from 'node:assert/strict'
import { parseRoomConfig } from '../src/services/roomConfig.js'

test('parses room membership and defaults role to member', () => {
  assert.deepEqual(parseRoomConfig('{"general":{"name":"General","members":[{"uid":"u1"}]}}'), [
    { roomId: 'general', name: 'General', members: [{ uid: 'u1', role: 'member' }] },
  ])
})

test('rejects malformed or duplicate memberships', () => {
  assert.throws(() => parseRoomConfig('{'), /valid JSON/)
  assert.throws(() => parseRoomConfig('{"general":{"name":"General","members":[{"uid":"u"},{"uid":"u"}]}}'), /duplicate/)
})

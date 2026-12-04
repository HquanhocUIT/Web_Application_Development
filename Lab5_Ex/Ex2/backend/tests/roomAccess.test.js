import assert from 'node:assert/strict'
import test from 'node:test'
import { findRoomMembership, isRoomMember, isValidRoomId } from '../src/services/roomAccess.js'

test('checks room membership by UID and preserves the assigned role', () => {
  const room = { members: [{ uid: 'member-1', role: 'moderator' }] }
  assert.deepEqual(isRoomMember(room, 'member-1'), { uid: 'member-1', role: 'moderator' })
  assert.equal(isRoomMember(room, 'other-user'), null)
})

test('queries membership using the verified UID', async () => {
  let query
  const Room = { findOne(filter) { query = filter; return { lean: async () => ({ roomId: 'general', members: [{ uid: 'u1', role: 'member' }] }) } } }
  const access = await findRoomMembership(Room, 'general', 'u1')
  assert.deepEqual(query, { roomId: 'general', 'members.uid': 'u1' })
  assert.equal(access.member.role, 'member')
})

test('validates room slugs', () => {
  assert.equal(isValidRoomId('design-team_2'), true)
  assert.equal(isValidRoomId('../private'), false)
  assert.equal(isValidRoomId(''), false)
  assert.equal(isValidRoomId('a'.repeat(49)), false)
})

import assert from 'node:assert/strict'
import test from 'node:test'
import {
  createListMessagesHandler,
  createPostMessageHandler,
  createPusherAuthHandler,
} from '../src/controllers/chatController.js'

const response = () => ({ code: 200, body: null, status(code) { this.code = code; return this }, json(body) { this.body = body; return this } })
const roomModel = (room = { roomId: 'general', members: [{ uid: 'u1', role: 'moderator' }] }) => ({
  findOne(filter) {
    assert.deepEqual(filter, { roomId: 'general', 'members.uid': 'u1' })
    return { lean: async () => room }
  },
})

test('rejects empty and oversized message text before database access', async () => {
  let lookups = 0
  const handler = createPostMessageHandler({ Room: { findOne: () => { lookups += 1 } }, Message: { create: async () => ({}) } })
  for (const text of ['  ', 'x'.repeat(2001)]) {
    const res = response()
    await handler({ params: { roomId: 'general' }, body: { text }, user: { uid: 'u1' } }, res, () => {})
    assert.equal(res.code, 400)
  }
  assert.equal(lookups, 0)
})

test('uses verified sender UID and room role instead of client-supplied identity', async () => {
  let inserted
  const handler = createPostMessageHandler({
    Room: roomModel(),
    Message: { create: async (message) => { inserted = message; return { _id: 'm1', ...message } } },
  })
  const res = response()
  await handler({
    params: { roomId: 'general' },
    body: { text: '  Hello room  ', senderUid: 'spoofed', role: 'admin', senderName: 'Spoofed' },
    user: { uid: 'u1', name: 'Mina Chen' },
  }, res, () => {})
  assert.equal(res.code, 201)
  assert.deepEqual(inserted, { roomId: 'general', senderUid: 'u1', senderName: 'Mina Chen', role: 'moderator', text: 'Hello room' })
})

test('returns authorized chronological history with a bounded limit', async () => {
  const messages = [{ _id: 'older' }, { _id: 'newer' }]
  const calls = []
  const Message = {
    find(filter) {
      calls.push(['find', filter])
      return { sort(sort) {
        calls.push(['sort', sort])
        return { limit(limit) {
          calls.push(['limit', limit])
          return { lean: async () => messages }
        } }
      } }
    },
  }
  const handler = createListMessagesHandler({ Room: roomModel(), Message })
  const res = response()
  await handler({ params: { roomId: 'general' }, query: { limit: '1000' }, user: { uid: 'u1' } }, res, () => {})
  assert.deepEqual(calls, [
    ['find', { roomId: 'general' }],
    ['sort', { createdAt: -1, _id: -1 }],
    ['limit', 100],
  ])
  assert.deepEqual(res.body, messages.reverse())
})

test('denies private Pusher channel authorization to non-members', async () => {
  const handler = createPusherAuthHandler({ Room: roomModel(null), pusher: { authorizeChannel() { throw new Error('must not authorize') } } })
  const res = response()
  await handler({ body: { socket_id: '123.456', channel_name: 'private-room-general' }, user: { uid: 'u1' } }, res, () => {})
  assert.equal(res.code, 403)
  assert.deepEqual(res.body, { error: 'Room access denied.' })
})

test('authorizes a private Pusher channel after membership check', async () => {
  const authorization = { auth: 'signed-auth' }
  const pusher = { authorizeChannel(socketId, channelName) {
    assert.equal(socketId, '123.456')
    assert.equal(channelName, 'private-room-general')
    return authorization
  } }
  const handler = createPusherAuthHandler({ Room: roomModel(), pusher })
  const res = response()
  await handler({ body: { socket_id: '123.456', channel_name: 'private-room-general' }, user: { uid: 'u1' } }, res, () => {})
  assert.deepEqual(res.body, authorization)
})

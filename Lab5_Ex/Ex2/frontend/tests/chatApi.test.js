import assert from 'node:assert/strict'
import test from 'node:test'
import { listRooms, postRoomMessage } from '../src/api/chatApi.js'

test('requests authorized rooms with a fresh Firebase ID token', async () => {
  const originalFetch = globalThis.fetch
  let request
  globalThis.fetch = async (...args) => {
    request = args
    return { ok: true, json: async () => [{ roomId: 'general' }] }
  }
  try {
    const rooms = await listRooms({ getIdToken: async () => 'fresh-token' })
    assert.deepEqual(rooms, [{ roomId: 'general' }])
    assert.equal(request[0], '/api/v1/rooms')
    assert.equal(request[1].headers.Authorization, 'Bearer fresh-token')
  } finally {
    globalThis.fetch = originalFetch
  }
})

test('posts only message text and encodes the room path', async () => {
  const originalFetch = globalThis.fetch
  let request
  globalThis.fetch = async (...args) => {
    request = args
    return { ok: true, json: async () => ({ _id: 'db-id', text: 'hello' }) }
  }
  try {
    await postRoomMessage('team room', 'hello', { getIdToken: async () => 'token' })
    assert.equal(request[0], '/api/v1/rooms/team%20room/messages')
    assert.equal(request[1].method, 'POST')
    assert.deepEqual(JSON.parse(request[1].body), { text: 'hello' })
  } finally {
    globalThis.fetch = originalFetch
  }
})

test('surfaces a safe API error message', async () => {
  const originalFetch = globalThis.fetch
  globalThis.fetch = async () => ({ ok: false, json: async () => ({ error: 'Room access denied.' }) })
  try {
    await assert.rejects(listRooms({ getIdToken: async () => 'token' }), /Room access denied/)
  } finally {
    globalThis.fetch = originalFetch
  }
})

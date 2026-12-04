import assert from 'node:assert/strict'
import test from 'node:test'
import { connectRealtimeRoom, mergeMessages } from '../src/realtime/realtimeRoom.js'

function createPusherFixture() {
  const handlers = new Map()
  const calls = []
  const channel = {
    bind(event, callback) {
      handlers.set(event, callback)
      calls.push(['bind', event])
    },
    unbind(event, callback) {
      assert.equal(handlers.get(event), callback)
      handlers.delete(event)
      calls.push(['unbind', event])
    },
  }
  const client = {
    subscribe: (name) => { calls.push(['subscribe', name]); return channel },
    unsubscribe: (name) => calls.push(['unsubscribe', name]),
    disconnect: () => calls.push(['disconnect']),
  }
  return { client, channel, handlers, calls }
}

test('connects to a room private channel and binds message and status handlers', () => {
  const fixture = createPusherFixture()
  const cleanup = connectRealtimeRoom({
    client: fixture.client,
    roomId: 'general',
    onMessage() {},
    onHistory() {},
    loadHistory: async () => [],
    onStatus() {},
    onError() {},
  })

  assert.deepEqual(fixture.calls.slice(0, 4), [
    ['subscribe', 'private-room-general'],
    ['bind', 'chat-message'],
    ['bind', 'pusher:subscription_succeeded'],
    ['bind', 'pusher:subscription_error'],
  ])
  cleanup()
})

test('cleans every event binding, unsubscribes, and disconnects once', () => {
  const fixture = createPusherFixture()
  const cleanup = connectRealtimeRoom({
    client: fixture.client,
    roomId: 'general',
    onMessage() {},
    onHistory() {},
    loadHistory: async () => [],
    onStatus() {},
    onError() {},
  })

  cleanup()
  cleanup()

  assert.deepEqual(fixture.calls.slice(-5), [
    ['unbind', 'chat-message'],
    ['unbind', 'pusher:subscription_succeeded'],
    ['unbind', 'pusher:subscription_error'],
    ['unsubscribe', 'private-room-general'],
    ['disconnect'],
  ])
})

test('merges history and realtime events by stable MongoDB id', () => {
  const original = [{ _id: '1', text: 'first', createdAt: '2025-01-01T00:00:00Z' }]
  const merged = mergeMessages(original, [
    { _id: '1', text: 'first duplicate', createdAt: '2025-01-01T00:00:00Z' },
    { _id: '2', text: 'second', createdAt: '2025-01-01T00:00:01Z' },
  ])

  assert.equal(merged.length, 2)
  assert.deepEqual(merged.map((message) => message._id), ['1', '2'])
  assert.equal(original[0].text, 'first')
})

test('loads history after private-channel authorization and reports access state', async () => {
  const fixture = createPusherFixture()
  const status = []
  const history = []
  const errors = []
  connectRealtimeRoom({
    client: fixture.client,
    roomId: 'private',
    onMessage() {},
    onHistory: (messages) => history.push(messages),
    loadHistory: async () => [{ _id: 'history-1' }],
    onStatus: (nextStatus) => status.push(nextStatus),
    onError: (error) => errors.push(error),
  })
  await fixture.handlers.get('pusher:subscription_succeeded')()

  assert.deepEqual(status, ['connecting', 'connected'])
  assert.deepEqual(history, [[{ _id: 'history-1' }]])
  assert.equal(errors.length, 0)
})

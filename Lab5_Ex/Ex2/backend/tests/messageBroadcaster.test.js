import test from 'node:test'
import assert from 'node:assert/strict'
import { EventEmitter } from 'node:events'
import { startMessageBroadcaster } from '../src/services/messageBroadcaster.js'

function setup(hello = { setName: 'rs0' }) {
  const stream = new EventEmitter()
  stream.close = async () => { stream.closed = true }
  const triggers = []
  const deps = {
    Message: { watch: (pipeline) => { deps.pipeline = pipeline; return stream } },
    mongoose: { connection: { db: { admin: () => ({ command: async () => hello }) } } },
    pusher: { trigger: async (...args) => triggers.push(args) },
    logger: { error: () => {} },
  }
  return { deps, stream, triggers }
}

test('broadcasts insert to its private room with stable Mongo ID', async () => {
  const { deps, stream, triggers } = setup()
  const stop = await startMessageBroadcaster(deps)
  assert.deepEqual(deps.pipeline, [{ $match: { operationType: 'insert' } }])
  stream.emit('change', { operationType: 'insert', fullDocument: {
    _id: { toString: () => 'mongo-id' }, roomId: 'study', text: 'hello',
  } })
  await new Promise((resolve) => setImmediate(resolve))
  assert.equal(triggers.length, 1)
  assert.equal(triggers[0][0], 'private-room-study')
  assert.equal(triggers[0][1], 'chat-message')
  assert.equal(triggers[0][2]._id, 'mongo-id')
  await stop()
  assert.equal(stream.closed, true)
})

test('does not start Change Streams on standalone MongoDB', async () => {
  const { deps } = setup({ isWritablePrimary: true })
  await assert.rejects(startMessageBroadcaster(deps), /replica set or sharded cluster/)
})

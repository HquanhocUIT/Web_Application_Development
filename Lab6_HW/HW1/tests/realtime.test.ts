import assert from 'node:assert/strict'
import { test } from 'node:test'
import { randomUUID } from 'node:crypto'
import request from 'supertest'
import { FEED_CHANNEL, type PostEvent } from '../shared/contracts.js'
import { createPusherGateway } from '../server/infrastructure/pusher.js'
import { createApp } from '../server/http/app.js'
import { createServer } from 'node:http'
import { once } from 'node:events'
import { drainAndClose } from '../server/http/shutdown.js'

test('Pusher channel authorization is authenticated, schema validated and restricted to the community channel', async () => {
  const calls: Array<[string, string]> = []
  const realtime = createPusherGateway({
    trigger: async () => {},
    authorizeChannel(socket, channel) { calls.push([socket, channel]); return { auth: 'test-only-authorization' } },
  })
  const app = createApp({ verifyToken: async () => ({ uid: 'verified-user' }), realtime })
  const input = { socket_id: '123.456', channel_name: FEED_CHANNEL }
  const auth = () => request(app).post('/api/v2/pusher/auth').auth('test-token', { type: 'bearer' })
  await request(app).post('/api/v2/pusher/auth').send(input).expect(401)
  await auth().send({ ...input, socket_id: 'invalid' }).expect(400)
  await auth().send({ ...input, authorUid: 'forged' }).expect(400)
  await auth().send({ ...input, channel_name: 'private-another-community' }).expect(403)
  await auth().set('Content-Type', 'text/plain').send('body').expect(415)
  await auth().send({ ...input, socket_id: 'x'.repeat(5000) }).expect(413)
  await auth().type('form').send('a=1&b=2&c=3&d=4&e=5&f=6').expect(413)
  assert.equal(calls.length, 0)
  assert.deepEqual((await auth().send(input).expect(200)).body, { auth: 'test-only-authorization' })
  assert.deepEqual((await auth().type('form').send(input).expect(200)).body, { auth: 'test-only-authorization' })
  assert.deepEqual(calls, [[input.socket_id, FEED_CHANNEL], [input.socket_id, FEED_CHANNEL]])
})

test('shutdown drains in-flight HTTP work before releasing publisher and database resources', async () => {
  function deferred() {
    let resolve = () => {}
    const promise = new Promise<void>((done) => { resolve = done })
    return { promise, resolve }
  }
  const received = deferred()
  const releaseRequest = deferred()
  let providersReleased = false
  const server = createServer((_req, res) => {
    received.resolve()
    void releaseRequest.promise.then(() => { res.end('published') })
  })
  server.listen(0, '127.0.0.1')
  await once(server, 'listening')
  const address = server.address()
  assert.ok(address && typeof address !== 'string')
  const response = fetch(`http://127.0.0.1:${address.port}/`)
  await received.promise
  const closing = drainAndClose(server, async () => { providersReleased = true })
  assert.equal(server.listening, false)
  assert.equal(providersReleased, false)
  releaseRequest.resolve()
  assert.equal(await (await response).text(), 'published')
  await closing
  assert.equal(providersReleased, true)
})

test('Pusher adapter publishes bounded schema-validated notifications and sanitizes provider failures', async () => {
  const calls: Array<{ channel: string; event: string; data: PostEvent }> = []
  let available = true
  const realtime = createPusherGateway({
    trigger: async (channel, event, data) => {
      if (!available) throw new Error('test-only-private-provider-detail')
      calls.push({ channel, event, data })
    },
    authorizeChannel() {
      if (!available) throw new Error('test-only-private-provider-detail')
      return { auth: 'test-only-authorization' }
    },
  })
  const event: PostEvent = { type: 'post.created', post: { _id: '1234567890abcdef12345678', clientMutationId: randomUUID(), revision: 1 } }
  await realtime.publish(event)
  assert.deepEqual(calls[0], { channel: FEED_CHANNEL, event: 'post.created', data: event })
  assert.ok(Buffer.byteLength(JSON.stringify(event)) < 1024)
  await assert.rejects(realtime.publish({ ...event, post: { ...event.post, revision: -1 } }))
  assert.equal(calls.length, 1)
  available = false
  await assert.rejects(realtime.publish(event), { status: 503, code: 'REALTIME_UNAVAILABLE' })
  const app = createApp({ verifyToken: async () => ({ uid: 'user' }), realtime })
  const failed = await request(app).post('/api/v2/pusher/auth').auth('test-token', { type: 'bearer' })
    .send({ socket_id: '123.456', channel_name: FEED_CHANNEL }).expect(503)
  assert.equal(JSON.stringify(failed.body).includes('private-provider-detail'), false)
})

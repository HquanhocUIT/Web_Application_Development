import { existsSync, mkdirSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { execFileSync } from 'node:child_process'
import { createServer, type Server } from 'node:https'
import { once } from 'node:events'
import { randomUUID } from 'node:crypto'
import express from 'express'
import cors from 'cors'
import { z } from 'zod'
import mongoose from 'mongoose'
import { MongoMemoryReplSet } from 'mongodb-memory-server'
import { build } from 'vite'
import { createApp } from '../../server/http/app.js'
import { AppError } from '../../server/domain/errors.js'
import { createModels } from '../../server/infrastructure/models.js'
import { createPostRepository, preparePostModels } from '../../server/infrastructure/post-repository.js'
import { createUploadRepository } from '../../server/infrastructure/uploads.js'
import { createSigningService, type MediaStorage } from '../../server/application/media.js'
import { createPostCreationService } from '../../server/application/posts.js'
import { WebSocketServer, WebSocket } from 'ws'
import { FEED_CHANNEL, postEventSchema, type PostEvent } from '../../shared/contracts.js'

const APP_ORIGIN = 'https://127.0.0.1:4174'
const STORAGE_ORIGIN = 'https://127.0.0.1:4175'
mkdirSync('.cache/test-tls', { recursive: true })
const openssl = process.platform === 'win32' && existsSync('C:/Program Files/Git/usr/bin/openssl.exe') ? 'C:/Program Files/Git/usr/bin/openssl.exe' : 'openssl'
execFileSync(openssl, ['req', '-x509', '-newkey', 'rsa:2048', '-nodes', '-keyout', resolve('.cache/test-tls/key.pem'), '-out', resolve('.cache/test-tls/cert.pem'), '-days', '1', '-subj', '/CN=localhost', '-addext', 'subjectAltName=IP:127.0.0.1,DNS:localhost'], { stdio: 'ignore', windowsHide: true })
const tls = { key: readFileSync('.cache/test-tls/key.pem'), cert: readFileSync('.cache/test-tls/cert.pem') }
await build({ configFile: resolve('tests/fixtures/vite.config.ts') })
const repl = await MongoMemoryReplSet.create({ replSet: { count: 1, storageEngine: 'wiredTiger' } })
const connection = await mongoose.createConnection(repl.getUri('hw1_browser_fixture'), { readConcern: { level: 'majority' } }).asPromise()
const models = createModels(connection)
await preparePostModels(models)
const uploads = await createUploadRepository(connection)
const posts = createPostRepository(connection, models)
const scenarioSchema = z.strictObject({
  expiredInstructionsOnce: z.boolean().default(false), expiredStorageOnce: z.boolean().default(false),
  failStorageOnce: z.boolean().default(false), failSaveAfterCommitOnce: z.boolean().default(false),
  unauthorized: z.boolean().default(false), saveDelayMs: z.number().int().min(0).max(3000).default(0),
  seedPosts: z.number().int().min(0).max(12).default(0), failFeedOnce: z.boolean().default(false), feedDelayMs: z.number().int().min(0).max(3000).default(0),
  realtime: z.boolean().default(false), suppressPublish: z.boolean().default(false), invalidDeltaOnce: z.boolean().default(false),
})
let scenario = scenarioSchema.parse({})
let signRequests = 0
let signCalls = 0
let saveRequests = 0
let feedReads = 0
const feedQueries: string[] = []
const deltaQueries: string[] = []
const sockets = new Map<WebSocket, boolean>()
let socketSequence = 0
let websocketEnabled = true
let authRequests = 0
let notifications = 0
function broadcast(value: PostEvent) {
  for (const [socket, subscribed] of sockets) if (subscribed && socket.readyState === WebSocket.OPEN) {
    socket.send(JSON.stringify({ event: 'post.created', channel: FEED_CHANNEL, data: JSON.stringify(value) })); notifications++
  }
}
const transfers: Array<{ authorization: string | null; cookie: string | null; contentType: string; fieldNames: string[]; fileName: string; fileSize: number; accepted: boolean }> = []
const records = new Map<string, { uploadId: string; key: string; type: string; size: number; expires: number; bytes?: Uint8Array<ArrayBuffer> }>()
const storage: MediaStorage = {
  async sign(uid, uploadId, input) {
    signCalls++
    const key = `uploads/${uid}/${uploadId}`
    records.set(key, { uploadId, key, type: input.contentType, size: input.size, expires: Date.now() + 120_000 })
    return { key, method: 'POST', url: `${STORAGE_ORIGIN}/upload`, fields: { key, 'Content-Type': input.contentType, Policy: `local-fixture:${uploadId}` }, expiresIn: 120 }
  },
  async inspect(key) { const row = records.get(key); return row?.bytes ? { contentType: row.type, size: row.bytes.byteLength, versionId: 'fixture-v1' } : null },
  urlFor(key, versionId) { const row = records.get(key); if (!row) throw new Error('Unknown fixture key'); return `${APP_ORIGIN}/__fixture/media/${row.uploadId}?versionId=${versionId}` },
}
const signing = createSigningService(uploads, storage)
const realtime = {
  async authorize() { return { auth: 'fixture-only-channel-authorization' } },
  async publish(value: PostEvent) { if (!scenario.suppressPublish) broadcast(postEventSchema.parse(value)) },
}
const creation = createPostCreationService(posts, uploads, storage, realtime)
const api = createApp({
  clientOrigin: APP_ORIGIN, posts, realtime,
  verifyToken: async (token) => {
    if (scenario.unauthorized || !['test-only-user-token', 'test-only-refreshed-token'].includes(token)) throw new AppError(401, 'UNAUTHORIZED', 'A valid Firebase Bearer token is required.')
    return { uid: 'fixture-member' }
  },
  signing: { async sign(uid, input) {
    const result = await signing.sign(uid, input)
    if (scenario.expiredInstructionsOnce) { scenario.expiredInstructionsOnce = false; return { ...result, expiresAt: '2000-01-01T00:00:00.000Z' } }
    return result
  } },
  creation: { async create(uid, input) {
    const result = await creation.create(uid, input)
    if (scenario.failSaveAfterCommitOnce) { scenario.failSaveAfterCommitOnce = false; throw new AppError(503, 'FIXTURE_AFTER_COMMIT', 'Local fixture response failure after commit.') }
    if (scenario.saveDelayMs) await new Promise((done) => setTimeout(done, scenario.saveDelayMs))
    return result
  } },
})
const site = express()
site.post('/__fixture/reset', express.json(), async (req, res) => {
  scenario = scenarioSchema.parse(req.body as unknown)
  await models.Post.deleteMany({})
  await models.Counter.updateOne({ _id: 'posts' }, { $set: { value: 0 } })
  await connection.model('IssuedUpload').deleteMany({})
  signRequests = 0; signCalls = 0; saveRequests = 0; transfers.length = 0; records.clear()
  feedReads = 0; feedQueries.length = 0
  deltaQueries.length = 0; authRequests = 0; notifications = 0; websocketEnabled = true
  for (let number = 1; number <= scenario.seedPosts; number++) await posts.create({
    authorUid: 'fixture-member', uploadId: randomUUID(), clientMutationId: randomUUID(), caption: `Fixture community post ${number}`,
    altText: 'A fictional tiny red marker', mediaUrl: `${APP_ORIGIN}/__fixture/seed-media`, contentType: 'image/png', size: 70,
  })
  res.json({ reset: true })
})
site.get('/__fixture/stats', async (_req, res) => { res.json({ signRequests, signCalls, saveRequests, transfers, feedReads, feedQueries, deltaQueries, authRequests, notifications, subscribers: [...sockets.values()].filter(Boolean).length, posts: await models.Post.countDocuments({}) }) })
site.get('/__fixture/realtime', (_req, res) => { res.json({ enabled: scenario.realtime }) })
site.post('/__fixture/connection', express.json(), (req, res) => {
  const input = z.strictObject({ enabled: z.boolean() }).parse(req.body as unknown)
  websocketEnabled = input.enabled
  if (!websocketEnabled) for (const socket of sockets.keys()) socket.close(1000)
  res.json({ enabled: websocketEnabled })
})
site.post('/__fixture/hints', express.json(), (req, res) => {
  const input = z.strictObject({ events: z.array(postEventSchema).max(20) }).parse(req.body as unknown)
  for (const event of input.events) broadcast(event)
  res.json({ sent: input.events.length })
})
site.get('/__fixture/seed-media', (_req, res) => { res.type('png').send(Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVQIHWP4z8DwHwAFgAI/ScLbtAAAAABJRU5ErkJggg==', 'base64')) })
site.get('/__fixture/health', (_req, res) => { res.json({ ready: true, mode: 'isolated-local-fixture' }) })
site.get('/__fixture/media/:id', (req, res) => {
  const row = [...records.values()].find((entry) => entry.uploadId === req.params.id)
  if (!row?.bytes) { res.sendStatus(404); return }
  res.set('Content-Type', row.type).set('X-Content-Type-Options', 'nosniff').send(Buffer.from(row.bytes))
})
site.get('/favicon.ico', (_req, res) => { res.sendStatus(204) })
site.use(async (req, res, next) => {
  if (req.method === 'POST' && req.path === '/api/v2/media/sign') signRequests++
  if (req.method === 'POST' && req.path === '/api/v2/posts') saveRequests++
  if (req.method === 'POST' && req.path === '/api/v2/pusher/auth') authRequests++
  if (req.method === 'GET' && req.path === '/api/v2/posts/delta') {
    deltaQueries.push(req.originalUrl)
    if (scenario.invalidDeltaOnce) { scenario.invalidDeltaOnce = false; res.status(400).json({ error: { code: 'INVALID_CURSOR' } }); return }
  }
  if (req.method === 'GET' && req.path === '/api/v2/posts') {
    feedReads++; feedQueries.push(req.originalUrl)
    if (scenario.failFeedOnce) { scenario.failFeedOnce = false; res.status(503).json({ error: { code: 'FIXTURE_READ_FAILURE', message: 'Local fixture read failure.' } }); return }
    if (scenario.feedDelayMs) await new Promise((done) => setTimeout(done, scenario.feedDelayMs))
  }
  if (req.path.startsWith('/api/v2/')) { api(req, res, next); return }
  next()
})
site.use(express.static(resolve('.cache/browser-client')))
const storageSite = express()
storageSite.use(cors({ origin: APP_ORIGIN, methods: ['POST', 'OPTIONS'], allowedHeaders: ['Content-Type'] }))
storageSite.post('/upload', express.raw({ type: () => true, limit: '12mb' }), async (req, res) => {
  const raw: unknown = req.body
  if (!Buffer.isBuffer(raw)) { res.sendStatus(400); return }
  const form = await new Request(`${STORAGE_ORIGIN}/upload`, { method: 'POST', headers: { 'Content-Type': req.get('Content-Type') ?? '' }, body: Uint8Array.from(raw).buffer }).formData()
  const key = form.get('key')
  const file = form.get('file')
  const row = typeof key === 'string' ? records.get(key) : undefined
  const fieldNames: string[] = []
  form.forEach((_entry, key) => fieldNames.push(key))
  const transfer = { authorization: req.get('Authorization') ?? null, cookie: req.get('Cookie') ?? null, contentType: req.get('Content-Type') ?? '', fieldNames, fileName: file instanceof File ? file.name : '', fileSize: file instanceof File ? file.size : 0, accepted: false }
  transfers.push(transfer)
  if (scenario.expiredStorageOnce && row) { scenario.expiredStorageOnce = false; row.expires = Date.now() - 1 }
  if (!row || row.expires < Date.now()) { res.sendStatus(403); return }
  if (scenario.failStorageOnce) { scenario.failStorageOnce = false; res.sendStatus(503); return }
  if (!(file instanceof File) || file.size !== row.size || file.type !== row.type || form.get('Content-Type') !== row.type || form.get('Policy') !== `local-fixture:${row.uploadId}`) { res.sendStatus(400); return }
  row.bytes = new Uint8Array(await file.arrayBuffer())
  transfer.accepted = true
  res.sendStatus(204)
})
storageSite.use((error: unknown, _req: express.Request, res: express.Response, next: express.NextFunction) => {
  if (res.headersSent) { next(error); return }
  if (!res.destroyed) res.sendStatus(400)
})
const servers: Server[] = [createServer(tls, site), createServer(tls, storageSite)]
const websocket = new WebSocketServer({ server: servers[0] })
websocket.on('connection', (socket) => {
  sockets.set(socket, false)
  socket.on('close', () => sockets.delete(socket))
  if (!websocketEnabled) { socket.close(1000); return }
  socket.send(JSON.stringify({ event: 'pusher:connection_established', data: JSON.stringify({ socket_id: `123.${++socketSequence}`, activity_timeout: 120 }) }))
  socket.on('message', (raw) => {
    const value: unknown = JSON.parse(raw.toString())
    const message = z.object({ event: z.string(), data: z.unknown().optional() }).parse(value)
    if (message.event === 'pusher:ping') socket.send(JSON.stringify({ event: 'pusher:pong', data: '{}' }))
    if (message.event === 'pusher:subscribe') {
      const input = z.object({ channel: z.literal(FEED_CHANNEL), auth: z.literal('fixture-only-channel-authorization') }).safeParse(message.data)
      if (!input.success) { socket.close(1008); return }
      sockets.set(socket, true)
      socket.send(JSON.stringify({ event: 'pusher_internal:subscription_succeeded', channel: FEED_CHANNEL, data: '{}' }))
    }
    if (message.event === 'pusher:unsubscribe') sockets.set(socket, false)
  })
})
servers[0]?.listen(4174, '127.0.0.1')
servers[1]?.listen(4175, '127.0.0.1')
await Promise.all(servers.map((server) => once(server, 'listening')))
console.info('HW1 browser fixture ready: local HTTPS, fake identity/storage, real isolated MongoDB Replica Set.')
async function stop() {
  for (const socket of sockets.keys()) socket.terminate()
  websocket.close()
  await Promise.all(servers.map((server) => new Promise<void>((done) => { server.close(() => done()); server.closeAllConnections() })))
  await connection.close()
  await repl.stop()
}
for (const signal of ['SIGINT', 'SIGTERM'] as const) process.once(signal, () => { void stop().catch(() => { process.exitCode = 1 }) })

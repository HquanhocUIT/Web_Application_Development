import assert from 'node:assert/strict'
import { after, before, test } from 'node:test'
import { randomUUID } from 'node:crypto'
import mongoose, { type Connection } from 'mongoose'
import { MongoMemoryReplSet } from 'mongodb-memory-server'
import request from 'supertest'
import { createModels, type Models } from '../server/infrastructure/models.js'
import { createPostRepository, preparePostModels } from '../server/infrastructure/post-repository.js'
import type { PostRepository, StoredPostInput } from '../server/application/posts.js'
import { createApp } from '../server/http/app.js'
import { createUploadRepository } from '../server/infrastructure/uploads.js'
import { createPostCreationService } from '../server/application/posts.js'
import { createSigningService, type MediaStorage } from '../server/application/media.js'
import type { PostEvent } from '../shared/contracts.js'

let repl: MongoMemoryReplSet
let connection: Connection
let models: Models
let posts: PostRepository

before(async () => {
  // A real, isolated mongod Replica Set, not a JavaScript database fake.
  repl = await MongoMemoryReplSet.create({ replSet: { count: 1, storageEngine: 'wiredTiger' } })
  connection = await mongoose.createConnection(repl.getUri('hw1_database_tests'), { readConcern: { level: 'majority' } }).asPromise()
  models = createModels(connection)
  await preparePostModels(models)
  posts = createPostRepository(connection, models)
}, { timeout: 120_000 })
after(async () => {
  await connection?.close()
  await repl?.stop()
})

function input(): StoredPostInput {
  return {
    authorUid: 'firebase-user', uploadId: randomUUID(), clientMutationId: randomUUID(), caption: 'Incident replay', altText: 'Illustrative replay frame',
    mediaUrl: 'https://cdn.example.test/uploads/media?versionId=123', contentType: 'image/png', size: 100,
  }
}

test('Post timestamps, required fields and indexes exist in real MongoDB; reload persists data', async () => {
  assert.equal(models.Post.schema.options.timestamps, true)
  const indexes = await models.Post.collection.indexes()
  assert.ok(indexes.some((index) => JSON.stringify(index.key) === JSON.stringify({ createdAt: -1, _id: -1 })))
  assert.ok(indexes.some((index) => index.key.revision === 1 && index.unique))
  await assert.rejects(new models.Post({ authorUid: 'user' }).validate())
  const result = await posts.create(input())
  assert.equal(result.created, true)
  assert.ok(Date.parse(result.post.createdAt) > 0)
  assert.equal(result.post.createdAt, result.post.updatedAt)
  const second = await mongoose.createConnection(repl.getUri('hw1_database_tests')).asPromise()
  try {
    const reloaded = createPostRepository(second, createModels(second))
    assert.deepEqual(await reloaded.get(result.post._id), result.post)
  } finally { await second.close() }
})

test('snapshot pagination is descending, deterministic at equal timestamps and excludes concurrent inserts', async () => {
  const drafts = Array.from({ length: 5 }, input)
  const created = []
  for (const draft of drafts) created.push((await posts.create(draft)).post)
  const ids = created.map((post) => post._id)
  // Set equal timestamps in the test database only to exercise _id tie-breaking.
  await models.Post.collection.updateMany({ _id: { $in: ids.map((id) => new mongoose.Types.ObjectId(id)) } }, { $set: { createdAt: new Date('2090-01-01T00:00:00Z') } })
  const first = await posts.list({ limit: 2 })
  const late = (await posts.create(input())).post
  const seen = [...first.items]
  let cursor = first.nextCursor
  while (cursor) {
    const page = await posts.list({ limit: 2, cursor })
    assert.equal(page.syncCursor, first.syncCursor)
    seen.push(...page.items)
    cursor = page.nextCursor
  }
  assert.equal(new Set(seen.map((post) => post._id)).size, seen.length)
  assert.equal(seen.some((post) => post._id === late._id), false)
  assert.deepEqual(seen.filter((post) => ids.includes(post._id)).map((post) => post._id), [...ids].sort().reverse())
  const delta = await posts.delta({ after: Number(first.syncCursor), limit: 50 })
  assert.deepEqual(delta.items.map((post) => post._id), [late._id])
})

test('concurrent identical retries store one post, one revision and reject conflicting reuse', async () => {
  const draft = input()
  const before = await posts.list({ limit: 1 })
  const results = await Promise.all(Array.from({ length: 8 }, () => posts.create(draft)))
  assert.equal(results.filter((result) => result.created).length, 1)
  assert.equal(new Set(results.map((result) => result.post._id)).size, 1)
  assert.equal(await models.Post.countDocuments({ uploadId: draft.uploadId }), 1)
  const after = await posts.list({ limit: 1 })
  assert.equal(Number(after.syncCursor), Number(before.syncCursor) + 1)
  await assert.rejects(posts.create({ ...draft, caption: 'Conflicting content' }), { status: 409 })
  await assert.rejects(posts.create({ ...draft, clientMutationId: randomUUID() }), { status: 409 })
  assert.equal((await posts.list({ limit: 1 })).syncCursor, after.syncCursor)
})

test('delta paging recovers every committed concurrent insert without gaps or timestamp dependence', async () => {
  const base = Number((await posts.list({ limit: 1 })).syncCursor)
  await Promise.all(Array.from({ length: 6 }, () => posts.create(input())))
  const revisions: number[] = []
  let after = base
  for (;;) {
    const result = await posts.delta({ after, limit: 2 })
    revisions.push(...result.items.map((post) => post.revision))
    after = Number(result.syncCursor)
    if (!result.hasMore) break
  }
  assert.deepEqual(revisions, Array.from({ length: 6 }, (_, index) => base + index + 1))
  assert.deepEqual((await posts.delta({ after, limit: 2 })).items, [])
  await assert.rejects(posts.delta({ after: after + 1, limit: 2 }), { status: 400 })
})

test('feed HTTP routes reject malformed queries/IDs/cursors and return canonical public posts', async () => {
  const app = createApp({ posts })
  const created = (await posts.create(input())).post
  const response = await request(app).get(`/api/v2/posts/${created._id}`).expect(200)
  assert.deepEqual(response.body, { post: created })
  assert.equal('uploadId' in response.body.post, false)
  await request(app).get('/api/v2/posts/000000000000000000000000').expect(404)
  for (const url of ['/api/v2/posts/bad', '/api/v2/posts?limit=51', '/api/v2/posts?limit=1&limit=2', '/api/v2/posts?cursor=bad', '/api/v2/posts?unknown=x', '/api/v2/posts/delta?after=-1', '/api/v2/posts/delta?after=9007199254740991']) {
    await request(app).get(url).expect(400)
  }
  const page = await request(app).get('/api/v2/posts?limit=2').expect(200)
  assert.equal(page.body.items.length, 2)
  assert.equal(typeof page.body.syncCursor, 'string')
})

test('issued-upload metadata persists with server ownership and unique object keys', async () => {
  const uploads = await createUploadRepository(connection)
  const upload = { uploadId: randomUUID(), ownerUid: 'verified-user', key: `uploads/test/${randomUUID()}`, contentType: 'image/png' as const, size: 123, completionExpiresAt: new Date('2026-12-21T01:00:00Z') }
  await uploads.issue(upload)
  assert.deepEqual(await uploads.get(upload.uploadId), upload)
  assert.equal(await uploads.get(randomUUID()), null)
  await assert.rejects(uploads.issue({ ...upload, uploadId: randomUUID() }))
})

test('HTTP signing-to-persistence journey uses real MongoDB and concurrent retries converge after publish failure', async () => {
  const uploads = await createUploadRepository(connection)
  let uploaded = false
  let publishAvailable = false
  const events: PostEvent[] = []
  const storage: MediaStorage = {
    sign: async (uid, id) => ({ key: `uploads/${uid}/${id}`, method: 'POST', url: 'https://storage.example.test/', fields: { key: id }, expiresIn: 120 }),
    inspect: async () => uploaded ? { contentType: 'image/png', size: 123, versionId: 'immutable-v1' } : null,
    urlFor: (key, version) => `https://cdn.example.test/${key}?versionId=${version}`,
  }
  const creation = createPostCreationService(posts, uploads, storage, { publish: async (event) => {
    assert.ok(await posts.get(event.post._id))
    if (!publishAvailable) throw new Error('test-only offline publisher')
    events.push(event)
  } })
  const app = createApp({ verifyToken: async () => ({ uid: 'http-verified-user' }), posts, signing: createSigningService(uploads, storage), creation })
  const signed = await request(app).post('/api/v2/media/sign').auth('test-token', { type: 'bearer' }).send({ contentType: 'image/png', size: 123 }).expect(201)
  const draft = { uploadId: signed.body.uploadId as string, clientMutationId: randomUUID(), caption: 'HTTP replay', altText: 'Illustrative replay' }
  const create = () => request(app).post('/api/v2/posts').auth('test-token', { type: 'bearer' }).send(draft)
  await create().expect(409)
  uploaded = true
  const before = await posts.list({ limit: 1 })
  const responses = await Promise.all(Array.from({ length: 6 }, create))
  assert.equal(responses.filter((response) => response.status === 201).length, 1)
  assert.equal(responses.filter((response) => response.status === 200).length, 5)
  assert.equal(responses.every((response) => response.body.realtime === 'pending'), true)
  const delta = await request(app).get(`/api/v2/posts/delta?after=${before.syncCursor}`).expect(200)
  assert.equal(delta.body.items.length, 1)
  assert.equal(delta.body.items[0].authorUid, 'http-verified-user')
  assert.equal(events.length, 0)
  publishAvailable = true
  const retry = await create().expect(200)
  assert.equal(retry.body.realtime, 'published')
  assert.equal(events.length, 1)
  assert.equal(await models.Post.countDocuments({ uploadId: draft.uploadId }), 1)
})

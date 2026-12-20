import assert from 'node:assert/strict'
import { test } from 'node:test'
import { randomUUID } from 'node:crypto'
import request from 'supertest'
import { createPostCreationService, type PostRepository, type StoredPostInput } from '../server/application/posts.js'
import type { IssuedUpload, StoredMedia } from '../server/application/media.js'
import type { Post, PostEvent } from '../shared/contracts.js'
import { createApp } from '../server/http/app.js'

function fixture() {
  const uploadId = randomUUID()
  const draft = { uploadId, clientMutationId: randomUUID(), caption: 'Replay evidence', altText: 'Illustrative replay' }
  let upload: IssuedUpload | null = { uploadId, ownerUid: 'user', key: 'uploads/user/media', contentType: 'image/png', size: 123, completionExpiresAt: new Date('2090-01-01T00:00:00Z') }
  let object: StoredMedia | null = { contentType: 'image/png', size: 123, versionId: 'version-1' }
  let saved: { post: Post; uploadId: string } | null = null
  let writes = 0
  let inspections = 0
  let failDatabase = false
  let failPublish = false
  const events: PostEvent[] = []
  const repository: PostRepository = {
    get: async () => saved?.post ?? null,
    findByMutation: async () => saved,
    create: async (input: StoredPostInput) => {
      if (failDatabase) throw new Error('database-private-detail')
      writes++
      saved = { post: {
        _id: '1234567890abcdef12345678', authorUid: input.authorUid, clientMutationId: input.clientMutationId,
        caption: input.caption, altText: input.altText, mediaUrl: input.mediaUrl, contentType: input.contentType, size: input.size,
        revision: 1, createdAt: '2026-12-21T00:00:00.000Z', updatedAt: '2026-12-21T00:00:00.000Z',
      }, uploadId }
      return { post: saved.post, created: true }
    },
    list: async () => ({ items: saved ? [saved.post] : [], nextCursor: null, syncCursor: saved ? '1' : '0' }),
    delta: async () => ({ items: saved ? [saved.post] : [], syncCursor: saved ? '1' : '0', hasMore: false }),
  }
  const service = createPostCreationService(repository,
    { get: async () => upload, issue: async () => {} },
    { sign: async () => { throw new Error('unused') }, inspect: async () => { inspections++; return object }, urlFor: (_key, version) => `https://cdn.example.test/media?versionId=${version}` },
    { publish: async (event) => {
      assert.ok(saved, 'event must follow persistence')
      if (failPublish) throw new Error('provider-private-detail')
      events.push(event)
    } }, () => new Date('2026-12-21T00:00:00Z'))
  return {
    draft, service, repository, events, counters: () => ({ writes, inspections }),
    setUpload: (value: IssuedUpload | null) => { upload = value },
    setObject: (value: StoredMedia | null) => { object = value },
    failDatabase: () => { failDatabase = true }, failPublish: (value: boolean) => { failPublish = value },
  }
}

test('post service rejects unissued/foreign/expired uploads and missing/mismatched stored media', async () => {
  for (const mode of ['missing', 'foreign', 'expired', 'not-uploaded', 'wrong-type', 'wrong-size']) {
    const f = fixture()
    if (mode === 'missing') f.setUpload(null)
    if (mode === 'foreign' || mode === 'expired') f.setUpload({ uploadId: f.draft.uploadId, ownerUid: mode === 'foreign' ? 'other-user' : 'user', key: 'uploads/key', contentType: 'image/png', size: 123, completionExpiresAt: new Date(mode === 'expired' ? '2020-01-01' : '2090-01-01') })
    if (mode === 'not-uploaded') f.setObject(null)
    if (mode === 'wrong-type') f.setObject({ contentType: 'text/html', size: 123, versionId: 'v1' })
    if (mode === 'wrong-size') f.setObject({ contentType: 'image/png', size: 1, versionId: 'v1' })
    await assert.rejects(f.service.create('user', f.draft), { status: ['missing', 'foreign'].includes(mode) ? 403 : 409 })
    assert.equal(f.counters().writes, 0)
    assert.equal(f.events.length, 0)
  }
})

test('successful creation uses immutable storage URL/server identity and identical retry republishes without reinspection', async () => {
  const f = fixture()
  const first = await f.service.create('user', f.draft)
  assert.equal(first.created, true)
  assert.equal(first.post.authorUid, 'user')
  assert.equal(first.post.mediaUrl, 'https://cdn.example.test/media?versionId=version-1')
  assert.equal(first.realtime, 'published')
  f.setUpload(null)
  f.setObject(null)
  const retry = await f.service.create('user', f.draft)
  assert.equal(retry.created, false)
  assert.equal(retry.post._id, first.post._id)
  assert.deepEqual(f.counters(), { writes: 1, inspections: 1 })
  assert.equal(f.events.length, 2)
  await assert.rejects(f.service.create('user', { ...f.draft, caption: 'conflict' }), { status: 409 })
})

test('publication failure returns pending after commit; identical retry republishes and database failure emits nothing', async () => {
  const f = fixture()
  f.failPublish(true)
  const first = await f.service.create('user', f.draft)
  assert.equal(first.created, true)
  assert.equal(first.realtime, 'pending')
  assert.equal((await f.repository.delta({ after: 0, limit: 20 })).items.length, 1)
  f.failPublish(false)
  const retry = await f.service.create('user', f.draft)
  assert.equal(retry.created, false)
  assert.equal(retry.realtime, 'published')
  assert.equal(f.counters().writes, 1)
  const broken = fixture()
  broken.failDatabase()
  await assert.rejects(broken.service.create('user', broken.draft))
  assert.equal(broken.events.length, 0)
})

test('HTTP creation rejects forged fields/invalid content before side effects and returns 201 then 200 on retry', async () => {
  const f = fixture()
  const app = createApp({ verifyToken: async () => ({ uid: 'user' }), creation: f.service })
  const create = () => request(app).post('/api/v2/posts').auth('test-token', { type: 'bearer' })
  await request(app).post('/api/v2/posts').send(f.draft).expect(401)
  for (const patch of [{ authorUid: 'forged' }, { mediaUrl: 'https://foreign.example.test/' }, { caption: ' ' }, { createdAt: '2090-01-01' }]) {
    await create().send({ ...f.draft, ...patch }).expect(400)
  }
  await create().set('Content-Type', 'application/json').send('{bad').expect(400)
  await create().set('Content-Type', 'text/plain').send('body').expect(415)
  await create().send({ ...f.draft, caption: 'x'.repeat(33_000) }).expect(413)
  assert.deepEqual(f.counters(), { writes: 0, inspections: 0 })
  const first = await create().send(f.draft).expect(201)
  const retry = await create().send(f.draft).expect(200)
  assert.equal(retry.body.post._id, first.body.post._id)
  assert.equal(f.counters().writes, 1)
})

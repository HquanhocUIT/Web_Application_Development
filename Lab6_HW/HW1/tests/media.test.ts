import assert from 'node:assert/strict'
import { test } from 'node:test'
import { S3Client } from '@aws-sdk/client-s3'
import request from 'supertest'
import { createS3Storage } from '../server/infrastructure/s3.js'
import { createSigningService, type IssuedUpload, type MediaStorage } from '../server/application/media.js'
import { createApp } from '../server/http/app.js'

test('S3 SDK policy uses UID-scoped key, exact MIME/size and 120-second expiry without exposing secret', async () => {
  const s3 = new S3Client({ region: 'us-east-1', credentials: { accessKeyId: 'test-only-access-id', secretAccessKey: 'test-only-not-a-real-secret' } })
  try {
    const storage = createS3Storage(s3, 'test-only-bucket', 'https://cdn.example.test/media/')
    const before = Date.now()
    const result = await storage.sign('firebase-user', 'test-upload-id', { contentType: 'image/png', size: 123 })
    assert.equal(result.method, 'POST')
    assert.equal(result.expiresIn, 120)
    assert.equal(result.key, `uploads/${Buffer.from('firebase-user').toString('base64url')}/test-upload-id`)
    assert.equal(result.fields.key, result.key)
    assert.equal(result.fields['Content-Type'], 'image/png')
    const policy = JSON.parse(Buffer.from(result.fields.Policy ?? '', 'base64').toString('utf8')) as { expiration: string; conditions: unknown[] }
    assert.ok(Date.parse(policy.expiration) >= before + 118_000)
    assert.ok(Date.parse(policy.expiration) <= Date.now() + 121_000)
    assert.ok(policy.conditions.some((entry) => JSON.stringify(entry) === JSON.stringify(['content-length-range', 123, 123])))
    assert.equal(JSON.stringify(result).includes('test-only-not-a-real-secret'), false)
    assert.equal(storage.urlFor(result.key, 'version+/=').includes('versionId=version%2B%2F%3D'), true)
    assert.throws(() => createS3Storage(s3, 'bucket', 'http://cdn.example.test/'))
    assert.throws(() => createS3Storage(s3, 'bucket', 'https://cdn.example.test/?query=1'))
  } finally { s3.destroy() }
})

test('signing validates HTTP inputs before storage/recording, binds identity, limits requests and hides errors', async () => {
  const uploads: IssuedUpload[] = []
  let signingCalls = 0
  const storage: MediaStorage = {
    async sign(uid, uploadId) {
      signingCalls++
      return { key: `${uid}/${uploadId}`, method: 'POST', url: 'https://s3.example.test/', fields: { key: uploadId }, expiresIn: 120 }
    },
    inspect: async () => null, urlFor: () => 'https://cdn.example.test/media',
  }
  const signing = createSigningService({ issue: async (upload) => { uploads.push(upload) }, get: async () => null }, storage, () => new Date('2026-12-21T00:00:00Z'))
  const app = createApp({ verifyToken: async () => ({ uid: 'verified-user' }), signing })
  const sign = () => request(app).post('/api/v2/media/sign').auth('token', { type: 'bearer' })
  await request(app).post('/api/v2/media/sign').send({ contentType: 'image/png', size: 1 }).expect(401)
  for (const body of [{ contentType: 'text/html', size: 1 }, { contentType: 'image/png', size: 0 }, { contentType: 'image/png', size: 1, authorUid: 'forged' }]) {
    await sign().send(body).expect(400)
  }
  await sign().set('Content-Type', 'application/json').send('{bad-json').expect(400)
  await sign().set('Content-Type', 'text/plain').send('body').expect(415)
  await sign().send({ value: 'x'.repeat(5000) }).expect(413)
  assert.equal(signingCalls, 0)
  assert.equal(uploads.length, 0)
  const result = await sign().send({ contentType: 'image/png', size: 123 }).expect(201)
  assert.equal(result.body.expiresAt, '2026-12-21T00:02:00.000Z')
  assert.equal(uploads[0]?.ownerUid, 'verified-user')
  assert.equal(uploads[0]?.completionExpiresAt.toISOString(), '2026-12-21T01:00:00.000Z')
  assert.equal('key' in result.body, false)
  for (let count = 0; count < 23; count++) await sign().send({ contentType: 'image/png', size: 123 }).expect(201)
  const limited = await sign().send({ contentType: 'image/png', size: 123 }).expect(429)
  assert.equal(typeof limited.headers['retry-after'], 'string')
  assert.equal(uploads.length, 24)
})

test('S3 metadata adapter requires immutable versions and treats only 404 as an absent object', async () => {
  let statusCode = 200
  let version = 'immutable-version-1'
  const s3 = new S3Client({
    region: 'us-east-1', maxAttempts: 1,
    credentials: { accessKeyId: 'test-only-id', secretAccessKey: 'test-only-placeholder' },
    requestHandler: { async handle() {
      return { response: { statusCode, headers: { 'content-type': 'image/png', 'content-length': '123', 'x-amz-version-id': version } } }
    } },
  })
  try {
    const storage = createS3Storage(s3, 'test-only-bucket', 'https://cdn.example.test/')
    assert.deepEqual(await storage.inspect('uploads/test'), { contentType: 'image/png', size: 123, versionId: version })
    version = 'null'
    await assert.rejects(storage.inspect('uploads/test'), { status: 503, code: 'MEDIA_VERSIONING_REQUIRED' })
    statusCode = 404
    assert.equal(await storage.inspect('uploads/test'), null)
    statusCode = 403
    await assert.rejects(storage.inspect('uploads/test'), { status: 503, code: 'STORAGE_UNAVAILABLE' })
  } finally { s3.destroy() }
})

import assert from 'node:assert/strict'
import { test } from 'node:test'
import { randomUUID } from 'node:crypto'
import {
  createPostSchema, deltaQuerySchema, feedQuerySchema, httpsUrlSchema, MAX_MEDIA_BYTES,
  mediaFileSchema, postEventSchema, pusherAuthSchema, signInSchema, signMediaSchema, signUpSchema,
} from '../shared/contracts.js'
import { decodeCursor, encodeCursor } from '../server/application/cursors.js'

test('media validation enforces exact types and numeric byte boundaries', () => {
  for (const size of [1, MAX_MEDIA_BYTES]) assert.equal(signMediaSchema.safeParse({ contentType: 'image/png', size }).success, true)
  for (const size of [0, -1, 1.5, MAX_MEDIA_BYTES + 1, '12', null]) {
    assert.equal(signMediaSchema.safeParse({ contentType: 'image/png', size }).success, false)
  }
  for (const contentType of ['text/html', 'image/svg+xml', 'application/pdf', 'IMAGE/PNG']) {
    assert.equal(signMediaSchema.safeParse({ contentType, size: 1 }).success, false)
  }
  assert.equal(signMediaSchema.safeParse({ contentType: 'video/mp4', size: 10 }).success, true)
})

test('post input trims text and rejects forged authority fields and invalid IDs', () => {
  const input = { uploadId: randomUUID(), clientMutationId: randomUUID(), caption: '  Evidence  ', altText: '  Replay  ' }
  assert.equal(createPostSchema.parse(input).caption, 'Evidence')
  for (const field of ['authorUid', 'createdAt', 'updatedAt', 'mediaUrl', 'revision', '_id']) {
    assert.equal(createPostSchema.safeParse({ ...input, [field]: 'forged' }).success, false)
  }
  for (const patch of [{ caption: ' ' }, { altText: '' }, { caption: 'x'.repeat(5001) }, { altText: 'x'.repeat(1001) }, { uploadId: '../object' }]) {
    assert.equal(createPostSchema.safeParse({ ...input, ...patch }).success, false)
  }
})

test('queries have bounded limits and safe integer cursors without permissive coercion', () => {
  assert.deepEqual(feedQuerySchema.parse({}), { limit: 20 })
  assert.deepEqual(deltaQuerySchema.parse({}), { limit: 20, after: 0 })
  for (const limit of ['0', '51', '-1', '1.5', '', ['2'], '01', '1e1']) {
    assert.equal(feedQuerySchema.safeParse({ limit }).success, false)
  }
  for (const after of ['-1', '01', '1.1', '9007199254740992', ['1'], 'Infinity']) {
    assert.equal(deltaQuerySchema.safeParse({ after }).success, false)
  }
  assert.equal(feedQuerySchema.safeParse({ authorUid: 'injected' }).success, false)
})

test('feed cursor round trips and rejects malformed encoding/shape/date/object ID', () => {
  const cursor = { snapshot: 42, createdAt: '2026-12-20T00:00:00.000Z', id: '1234567890abcdef12345678' }
  assert.deepEqual(decodeCursor(encodeCursor(cursor)), cursor)
  for (const value of ['', 'not-json', 'A'.repeat(1025), encodeCursor(cursor) + '=']) assert.throws(() => decodeCursor(value), { status: 400 })
  for (const patch of [{ snapshot: -1 }, { createdAt: 'yesterday' }, { id: 'bad' }, { extra: true }]) {
    assert.throws(() => decodeCursor(Buffer.from(JSON.stringify({ ...cursor, ...patch })).toString('base64url')), { status: 400 })
  }
})

test('HTTPS destinations reject credential-bearing and unsafe URLs', () => {
  for (const value of ['', 'not a URL', 'https://', 'javascript:alert(1)', 'http://example.test/', 'https://a:b@example.test/', 'https://example.test/#fragment']) {
    assert.equal(httpsUrlSchema.safeParse(value).success, false)
  }
  assert.equal(httpsUrlSchema.safeParse('https://cdn.example.test/media?versionId=123').success, true)
})

test('auth, file, channel and external-event schemas reject malformed data', () => {
  assert.equal(signInSchema.safeParse({ email: 'bad', password: 'secret' }).success, false)
  assert.equal(signUpSchema.safeParse({ email: 'a@example.test', password: '12345', name: ' ' }).success, false)
  assert.equal(mediaFileSchema.safeParse(new File(['png'], 'image.png', { type: 'image/png' })).success, true)
  assert.equal(mediaFileSchema.safeParse(new File([], 'empty.png', { type: 'image/png' })).success, false)
  assert.equal(mediaFileSchema.safeParse({ type: 'image/png', size: 10 }).success, false)
  assert.equal(pusherAuthSchema.safeParse({ socket_id: '../1', channel_name: 'private-justice-feed' }).success, false)
  assert.equal(postEventSchema.safeParse({ type: 'post.created', post: { _id: 'bad' } }).success, false)
})

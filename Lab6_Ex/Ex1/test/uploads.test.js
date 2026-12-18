import assert from 'node:assert/strict'
import { createHmac } from 'node:crypto'
import { once } from 'node:events'
import { createServer } from 'node:http'
import { test } from 'node:test'
import { S3Client } from '@aws-sdk/client-s3'
import { createApp } from '../src/app.js'
import { signS3Upload } from '../src/upload.js'

test('POST /api/v1/uploads/sign', async (t) => {
  const userId = 'student/123'
  const secretAccessKey = 'offline-test-secret-only'
  const s3 = new S3Client({
    region: 'us-east-1',
    credentials: { accessKeyId: 'offline-test-access-key', secretAccessKey },
  })
  let signingCalls = 0
  const issued = []
  const app = createApp({
    firebaseAuth: {
      async verifyIdToken(token, checkRevoked) {
        assert.equal(checkRevoked, true)
        if (token === 'valid-test-token') return { uid: userId }

        const code = {
          expired: 'auth/id-token-expired',
          revoked: 'auth/id-token-revoked',
          unavailable: 'auth/internal-error',
        }[token] ?? 'auth/argument-error'
        throw Object.assign(new Error('Verifier details'), { code })
      },
    },
    signUpload(request) {
      signingCalls += 1
      return signS3Upload(s3, 'lab6-test-uploads', request)
    },
    imageUrlFor: (key) => `https://cdn.example.test/${key}`,
    posts: { recordUpload: async (upload) => issued.push(upload) },
  })
  const server = app.listen(0, '127.0.0.1')
  t.after(() => {
    s3.destroy()
    return new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve()))
  })
  await once(server, 'listening')
  const endpoint = `http://127.0.0.1:${server.address().port}/api/v1/uploads/sign`
  const metadata = { contentType: 'image/png', size: 12345 }

  function post(body, authorization = 'Bearer valid-test-token') {
    const headers = { 'Content-Type': 'application/json' }
    if (authorization) headers.Authorization = authorization
    return fetch(endpoint, { method: 'POST', headers, body: JSON.stringify(body) })
  }

  await t.test('denies missing, malformed, invalid, expired, and revoked credentials', async () => {
    for (const header of ['', 'Basic credentials', 'Bearer invalid', 'Bearer expired', 'Bearer revoked']) {
      const response = await post(metadata, header)
      assert.equal(response.status, 401, header)
      assert.equal(response.headers.get('WWW-Authenticate'), 'Bearer')
      assert.equal((await response.json()).fields, undefined)
    }
  })

  await t.test('denies unsupported MIME types, invalid sizes, and bad JSON', async () => {
    for (const body of [
      { contentType: 'text/html', size: 1024 },
      { contentType: 'image/png' },
      ...[0, -1, 1.5, '8', 10 * 1024 * 1024 + 1].map((size) => ({ ...metadata, size })),
    ]) {
      const response = await post(body)
      assert.equal(response.status, 400, JSON.stringify(body))
      assert.equal((await response.json()).fields, undefined)
    }

    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: 'Bearer valid-test-token' },
      body: '{',
    })
    assert.equal(response.status, 400)
    assert.deepEqual(await response.json(), { error: 'Invalid JSON.' })
  })

  await t.test('does not issue a signature if token verification is unavailable', async () => {
    const response = await post(metadata, 'Bearer unavailable')
    assert.equal(response.status, 500)
    assert.deepEqual(await response.json(), { error: 'Unable to issue an upload signature.' })
    assert.equal(signingCalls, 0)
  })

  await t.test('signs a short-lived S3 policy for the verified UID and requested MIME and size', async () => {
    const timeBeforeRequest = Date.now()
    const response = await post({ ...metadata, uid: 'different-user', key: 'arbitrary-path' })
    assert.equal(response.status, 200)
    assert.equal(response.headers.get('Cache-Control'), 'no-store')
    const body = await response.json()
    assert.equal(body.method, 'POST')
    assert.equal(body.expiresIn, 120)
    assert.equal(new URL(body.url).hostname, 'lab6-test-uploads.s3.us-east-1.amazonaws.com')
    assert.match(body.key, new RegExp(`^uploads/${Buffer.from(userId).toString('base64url')}/[a-f0-9-]{36}$`))
    assert.equal(body.fields.key, body.key)
    assert.equal(body.fields['Content-Type'], metadata.contentType)
    assert.equal(body.imageUrl, `https://cdn.example.test/${body.key}`)
    assert.deepEqual(issued, [{ ...metadata, uid: userId, key: body.key, imageUrl: body.imageUrl }])
    assert.match(body.fields['X-Amz-Signature'], /^[a-f0-9]{64}$/)
    assert.ok(!JSON.stringify(body).includes(secretAccessKey))

    const { expiration, conditions } = JSON.parse(Buffer.from(body.fields.Policy, 'base64').toString('utf8'))
    assert.ok(Date.parse(expiration) >= timeBeforeRequest + 118_000)
    assert.ok(Date.parse(expiration) <= Date.now() + 120_000)
    assert.ok(conditions.some((condition) => condition.key === body.key))
    assert.ok(conditions.some((condition) => condition['Content-Type'] === metadata.contentType))
    assert.ok(conditions.some((condition) =>
      Array.isArray(condition) && condition[0] === 'content-length-range' &&
      condition[1] === metadata.size && condition[2] === metadata.size))
    assert.equal(signingCalls, 1)
  })

  await t.test('S3 POST policy permits matching multipart uploads and rejects changed MIME or expiration', async (t) => {
    const response = await post(metadata)
    assert.equal(response.status, 200)
    const { fields, expiresIn } = await response.json()
    assert.ok(expiresIn <= 300)

    const hmac = (key, data) => createHmac('sha256', key).update(data).digest()
    const [, ...scope] = fields['X-Amz-Credential'].split('/')
    const signingKey = scope.reduce(hmac, `AWS4${secretAccessKey}`)
    let now = Date.now()
    const storage = createServer(async (req, res) => {
      const form = await new Request('http://127.0.0.1/', {
        method: 'POST', headers: req.headers, body: req, duplex: 'half',
      }).formData()
      const encoded = form.get('Policy')
      const { expiration, conditions } = JSON.parse(Buffer.from(encoded, 'base64').toString('utf8'))
      const signatureMatches = form.get('X-Amz-Signature') === hmac(signingKey, encoded).toString('hex')
      const conditionsMatch = conditions.every((condition) => {
        if (Array.isArray(condition)) {
          const [operator, min, max] = condition
          const size = form.get('file').size
          return operator === 'content-length-range' && size >= min && size <= max
        }
        return Object.entries(condition).every(([name, value]) => form.get(name) === value)
      })
      res.writeHead(signatureMatches && conditionsMatch && now < Date.parse(expiration) ? 204 : 403).end()
    }).listen(0, '127.0.0.1')
    t.after(() => new Promise((resolve) => storage.close(resolve)))
    await once(storage, 'listening')

    async function upload(contentType, size) {
      const body = new FormData()
      for (const [key, value] of Object.entries(fields)) body.append(key, value)
      body.set('Content-Type', contentType)
      body.append('file', new Blob([new Uint8Array(size)], { type: contentType }), 'upload.png')
      const result = await fetch(`http://127.0.0.1:${storage.address().port}`, { method: 'POST', body })
      return result.status
    }

    assert.equal(await upload(metadata.contentType, metadata.size), 204)
    assert.equal(await upload('image/jpeg', metadata.size), 403)
    assert.equal(await upload(metadata.contentType, metadata.size + 1), 403)
    now += expiresIn * 1000 + 1000
    assert.equal(await upload(metadata.contentType, metadata.size), 403)
  })
})

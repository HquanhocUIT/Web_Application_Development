import assert from 'node:assert/strict'
import { once } from 'node:events'
import { test } from 'node:test'
import { createApp } from '../src/app.js'
import { MAX_AVATAR_BYTES } from '../src/avatar.js'

test('avatar proxy authenticates, checks actual image bytes, and enforces 5 MiB', async (t) => {
  const transferred = []
  const app = createApp({
    firebaseAuth: { verifyIdToken: async () => ({ uid: 'avatar-owner' }) },
    imageUrlFor: (key) => `https://cdn.example.test/${key}`,
    async saveAvatar(upload) {
      transferred.push(upload)
      return 'avatars/owner/test-object'
    },
  })
  const server = app.listen(0, '127.0.0.1')
  t.after(() => new Promise((resolve) => server.close(resolve)))
  await once(server, 'listening')
  const endpoint = `http://127.0.0.1:${server.address().port}/api/v1/uploads/avatar`
  const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aH1sAAAAASUVORK5CYII=', 'base64')

  function send(bytes, authorized = true) {
    const body = new FormData()
    body.append('avatar', new Blob([bytes], { type: 'image/png' }), 'avatar.png')
    return fetch(endpoint, { method: 'POST', headers: authorized ? { Authorization: 'Bearer avatar-token' } : {}, body })
  }

  const missingToken = await send(png, false)
  assert.equal(missingToken.status, 401)
  await missingToken.json()
  const disguised = await send(Buffer.from('Not a PNG image'))
  assert.equal(disguised.status, 415)
  await disguised.json()
  const tooLarge = Buffer.alloc(MAX_AVATAR_BYTES + 1)
  png.copy(tooLarge)
  const oversized = await send(tooLarge)
  assert.equal(oversized.status, 413)
  await oversized.json()
  assert.equal(transferred.length, 0)

  const valid = await send(png)
  assert.equal(valid.status, 201)
  assert.deepEqual(await valid.json(), { imageUrl: 'https://cdn.example.test/avatars/owner/test-object' })
  assert.deepEqual(transferred, [{ uid: 'avatar-owner', buffer: png, contentType: 'image/png' }])
})

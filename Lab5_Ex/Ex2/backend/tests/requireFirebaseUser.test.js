import assert from 'node:assert/strict'
import test from 'node:test'
import { createRequireFirebaseUser } from '../src/middleware/requireFirebaseUser.js'

const response = () => ({ code: 200, body: null, status(code) { this.code = code; return this }, json(body) { this.body = body; return this } })

test('requires a bearer Firebase ID token', async () => {
  const res = response()
  let advanced = false
  await createRequireFirebaseUser({ verifyIdToken: async () => ({ uid: 'u1' }) })({ get: () => '' }, res, () => { advanced = true })
  assert.equal(res.code, 401)
  assert.equal(advanced, false)
})

test('verifies the token and attaches decoded identity', async () => {
  const identity = { uid: 'firebase-uid', email: 'member@example.test' }
  const request = { get: () => 'Bearer valid-token' }
  let advanced = false
  await createRequireFirebaseUser({ verifyIdToken: async (token) => { assert.equal(token, 'valid-token'); return identity } })(request, response(), () => { advanced = true })
  assert.equal(advanced, true)
  assert.equal(request.user, identity)
})

test('rejects invalid tokens without exposing verifier details', async () => {
  const res = response()
  const middleware = createRequireFirebaseUser({ verifyIdToken: async () => { throw new Error('private detail') } })
  await middleware({ get: () => 'Bearer expired' }, res, () => {})
  assert.equal(res.code, 401)
  assert.deepEqual(res.body, { error: 'Invalid or expired Firebase token.' })
})

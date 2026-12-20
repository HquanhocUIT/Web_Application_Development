import assert from 'node:assert/strict'
import { test } from 'node:test'
import express from 'express'
import request from 'supertest'
import { createApp } from '../server/http/app.js'
import { createFirebaseVerifier } from '../server/infrastructure/firebase.js'

test('all mutation endpoints reject bad credentials with 401 before parsing or side effects', async () => {
  let effects = 0
  const verified: Array<[string, boolean]> = []
  const verifyToken = createFirebaseVerifier({
    async verifyIdToken(token, checkRevoked) {
      verified.push([token, checkRevoked])
      if (token === 'valid') return { uid: 'verified-user' }
      throw { code: token === 'expired' ? 'auth/id-token-expired' : 'auth/invalid-id-token' }
    },
  })
  const routes = ['/api/v2/posts', '/api/v2/media/sign', '/api/v2/pusher/auth']
  const app = createApp({ verifyToken, registerRoutes(app) {
    for (const route of routes) app.post(route, express.json(), (_req, res) => {
      effects++
      res.json({ uid: (res.locals.actor as { uid: string }).uid })
    })
  } })
  for (const route of routes) {
    for (const value of ['', 'Basic secret', 'Bearer', 'Bearer two tokens', 'Bearer a,b', 'Bearer invalid', 'Bearer expired']) {
      let pending = request(app).post(route).set('Content-Type', 'application/json')
      if (value) pending = pending.set('Authorization', value)
      const response = await pending.send('{invalid-json').expect(401)
      assert.equal(response.headers['www-authenticate'], 'Bearer')
      assert.equal(response.body.error.code, 'UNAUTHORIZED')
      assert.equal(JSON.stringify(response.body).includes('secret'), false)
    }
  }
  assert.equal(effects, 0)
  const result = await request(app).post(routes[0]!).auth('valid', { type: 'bearer' }).send({ authorUid: 'forged' }).expect(200)
  assert.deepEqual(result.body, { uid: 'verified-user' })
  assert.equal(effects, 1)
  assert.equal(verified.every(([, checkRevoked]) => checkRevoked), true)
})

test('revoked and disabled credentials are 401; verifier outages fail closed with 503', async () => {
  for (const code of ['auth/id-token-revoked', 'auth/user-disabled', 'auth/user-not-found', 'auth/invalid-argument']) {
    const verifier = createFirebaseVerifier({ verifyIdToken: async () => { throw { code } } })
    await assert.rejects(verifier('token'), { status: 401 })
  }
  const verifyToken = createFirebaseVerifier({ verifyIdToken: async () => { throw new Error('upstream private details') } })
  const result = await request(createApp({ verifyToken })).post('/api/v2/posts').auth('token', { type: 'bearer' }).expect(503)
  assert.equal(result.body.error.code, 'AUTH_UNAVAILABLE')
  assert.equal(JSON.stringify(result.body).includes('private details'), false)
})

test('read health is public, unknown mutations fail closed, origins are restricted', async () => {
  const app = createApp({ verifyToken: async () => ({ uid: 'user' }) })
  await request(app).get('/api/v2/health').expect(200)
  await request(app).delete('/api/v2/posts/id').expect(401)
  const unauthorized = await request(app).post('/api/v2/posts').set('Origin', 'http://127.0.0.1:5173').expect(401)
  assert.equal(unauthorized.headers['access-control-allow-origin'], 'http://127.0.0.1:5173')
  await request(app).get('/api/v2/health').set('Origin', 'https://untrusted.example').expect(403)
  const preflight = await request(app).options('/api/v2/posts').set('Origin', 'http://127.0.0.1:5173')
    .set('Access-Control-Request-Method', 'POST').expect(204)
  assert.equal(preflight.headers['access-control-allow-origin'], 'http://127.0.0.1:5173')
  assert.equal(preflight.headers['access-control-allow-credentials'], undefined)
})

test('unexpected route errors return sanitized JSON through Express 5 async handling', async () => {
  const app = createApp({ registerRoutes(app) { app.get('/api/v2/crash', async () => { throw new Error('private-credential') }) } })
  const response = await request(app).get('/api/v2/crash').expect(500)
  assert.deepEqual(response.body, { error: { code: 'INTERNAL_ERROR', message: 'Unable to process this request.' } })
})

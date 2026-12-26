import { it, expect } from 'vitest'
import request from 'supertest'
import { v2 as cloudinary } from 'cloudinary'
import { createApp } from '../server/app.js'
import { createVerifyFirebaseToken } from '../server/middleware/verifyFirebaseToken.js'
const config = { cloudName: 'synthetic-cloud', apiKey: '123456', apiSecret: 'synthetic-local-only' }
const auth = createVerifyFirebaseToken(async () => ({ uid: 'synthetic-user' }))
it('returns the exact SDK-signed timestamp/folder contract and fresh server time', async () => {
  let now = 1800000000999
  const app = createApp(config, auth, () => now)
  for (const offset of [0, 3600_000]) {
    now = 1800000000999 + offset
    const res = await request(app).post('/sign-cloudinary').auth('synthetic', { type: 'bearer' }).send({})
    expect(res.status).toBe(200)
    const timestamp = Math.floor(now / 1000)
    expect(res.body).toEqual({ timestamp, folder: 'evidence-feed', apiKey: config.apiKey, cloudName: config.cloudName, ttl: 3600,
      signature: cloudinary.utils.api_sign_request({ timestamp, folder: 'evidence-feed' }, config.apiSecret) })
    expect(res.headers['cache-control']).toBe('no-store')
    expect(JSON.stringify(res.body)).not.toContain(config.apiSecret)
  }
})
it('requires authentication before parsing or signing, including invalid Firebase tokens', async () => {
  const app = createApp(config, createVerifyFirebaseToken(async () => { throw { code: 'auth/id-token-expired' } }))
  expect((await request(app).post('/sign-cloudinary').send({})).status).toBe(401)
  expect((await request(app).post('/sign-cloudinary').auth('expired', { type: 'bearer' }).send({})).status).toBe(401)
})
it.each([{ timestamp: 1 }, { folder: 'other' }, { ttl: 9999 }, { apiSecret: 'injected' }])('rejects overrides %j', async (body) => {
  expect((await request(createApp(config, auth)).post('/sign-cloudinary').auth('synthetic', { type: 'bearer' }).send(body)).status).toBe(400)
})
it('bounds request sizes and rejects malformed JSON without stack traces', async () => {
  const app = createApp(config, auth)
  expect((await request(app).post('/sign-cloudinary').auth('synthetic', { type: 'bearer' }).send({ junk: 'x'.repeat(2048) })).status).toBe(413)
  const res = await request(app).post('/sign-cloudinary').auth('synthetic', { type: 'bearer' }).set('Content-Type', 'application/json').send('{')
  expect(res.status).toBe(400); expect(res.body).toEqual({ error: 'Invalid request.' })
})

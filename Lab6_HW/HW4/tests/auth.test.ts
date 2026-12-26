import { describe, it, expect } from 'vitest'
import express from 'express'
import request from 'supertest'
import { createVerifyFirebaseToken, type VerifyToken } from '../server/middleware/verifyFirebaseToken.js'
import { cloudinaryConfigSchema } from '../server/config.js'
function app(verify: VerifyToken) {
  const app = express()
  app.post('/', createVerifyFirebaseToken(verify), (_req, res) => res.json({ uid: res.locals.actor.uid }))
  return app
}
describe('Firebase Bearer trust boundary', () => {
  it.each(['', 'Basic invalid', 'Bearer', 'Bearer two tokens', 'Bearer a,b'])('rejects malformed header %j with401', async (header) => {
    expect((await request(app(async () => { throw new Error('must not run') })).post('/').set('Authorization', header)).status).toBe(401)
  })
  it.each(['auth/id-token-expired', 'auth/id-token-revoked', 'auth/invalid-id-token', 'auth/user-disabled'])('maps %s to401', async (code) => {
    expect((await request(app(async () => { throw { code } })).post('/').auth('synthetic', { type: 'bearer' })).status).toBe(401)
  })
  it('accepts verified identity and refuses malformed identity', async () => {
    expect((await request(app(async () => ({ uid: 'user' }))).post('/').auth('synthetic', { type: 'bearer' })).body).toEqual({ uid: 'user' })
    expect((await request(app(async () => ({}))).post('/').auth('synthetic', { type: 'bearer' })).status).toBe(401)
  })
  it('returns sanitized503 for upstream outage', async () => {
    const res = await request(app(async () => { throw new Error('private credential') })).post('/').auth('synthetic', { type: 'bearer' })
    expect(res.status).toBe(503); expect(JSON.stringify(res.body)).not.toContain('private')
  })
  it('validates server config and runtime', () => {
    expect(cloudinaryConfigSchema.safeParse({ cloudName: '../escape', apiKey: '', apiSecret: '' }).success).toBe(false)
    expect(Number(process.versions.node.split('.')[0])).toBeGreaterThanOrEqual(24)
  })
})

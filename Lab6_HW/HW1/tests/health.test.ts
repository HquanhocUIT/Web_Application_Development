import assert from 'node:assert/strict'
import { test } from 'node:test'
import request from 'supertest'
import { createApp } from '../server/http/app.js'

test('health responds without leaking the framework header', async () => {
  const result = await request(createApp()).get('/api/v2/health').expect(200)
  assert.deepEqual(result.body, { status: 'ok' })
  assert.equal(result.headers['x-powered-by'], undefined)
})

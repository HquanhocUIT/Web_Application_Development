import assert from 'node:assert/strict'
import { test } from 'node:test'
import { readConfig } from '../server/config.js'
import { spawnSync } from 'node:child_process'
import { $ZodError } from 'zod/v4/core'

const configured = {
  CLIENT_ORIGIN: 'http://127.0.0.1:5173', MONGODB_URI: 'mongodb://127.0.0.1:27017/test?replicaSet=rs0',
  FIREBASE_PROJECT_ID: 'test-project', AWS_REGION: 'us-east-1', S3_BUCKET: 'test-bucket', CDN_BASE_URL: 'https://cdn.example.test/',
  PUSHER_APP_ID: 'test-app-id', PUSHER_KEY: 'test-public-key', PUSHER_SECRET: 'test-only-placeholder', PUSHER_CLUSTER: 'ap1',
}
test('runtime configuration requires explicit services and safe origins without leaking environment data', () => {
  const result = readConfig({ ...configured, UNRELATED_SECRET: 'not-real-test-value' })
  assert.equal(result.PORT, 4001)
  assert.equal('UNRELATED_SECRET' in result, false)
  for (const patch of [{ CLIENT_ORIGIN: 'http://public.example.test' }, { CLIENT_ORIGIN: 'https://example.test/path' }, { CDN_BASE_URL: 'http://cdn.example.test/' }, { CDN_BASE_URL: 'https://cdn.example.test/?key=1' }, { PORT: '0' }, { PORT: '65536' }, { MONGODB_URI: 'https://example.test' }, { FIREBASE_AUTH_EMULATOR_HOST: '127.0.0.1:9099' }]) {
    assert.throws(() => readConfig({ ...configured, ...patch }))
  }
  assert.throws(() => readConfig({}))
})

test('server entry fails clearly without required configuration and does not print input secrets', () => {
  const result = spawnSync(process.execPath, ['--import', 'tsx', 'server/index.ts'], {
    env: { ...process.env, MONGODB_URI: undefined, S3_BUCKET: 'test-private-configuration-value' }, encoding: 'utf8', timeout: 15_000,
  })
  assert.equal(result.status, 1)
  assert.match(result.stderr, /HW1 startup failed/)
  assert.equal(result.stderr.includes('test-private-configuration-value'), false)
})

test('malformed origin and CDN URLs fail as validation errors without escaping URL parser exceptions', () => {
  for (const field of ['CLIENT_ORIGIN', 'CDN_BASE_URL']) for (const value of ['', 'not a URL', 'https://']) {
    assert.throws(() => readConfig({ ...configured, [field]: value }), (error) => error instanceof $ZodError)
  }
})

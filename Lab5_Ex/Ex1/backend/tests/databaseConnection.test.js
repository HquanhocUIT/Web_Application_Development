import assert from 'node:assert/strict'
import test from 'node:test'
import { createDatabaseConnection } from '../src/config/databaseConnection.js'

test('requires a MongoDB URI before attempting a connection', async () => {
  let calls = 0
  const connectDatabase = createDatabaseConnection({
    connect: async () => { calls += 1 },
  })

  await assert.rejects(connectDatabase(''), /MONGODB_URI is required/)
  assert.equal(calls, 0)
})

test('awaits mongoose.connect and passes only the connection string', async () => {
  let resolveConnection
  const calls = []
  const connection = new Promise((resolve) => { resolveConnection = resolve })
  const connectDatabase = createDatabaseConnection({
    connect: (...args) => {
      calls.push(args)
      return connection
    },
  })
  let settled = false
  const result = connectDatabase('mongodb://127.0.0.1:27017/lab5_ex1').then(() => {
    settled = true
  })

  await Promise.resolve()
  assert.equal(settled, false)
  assert.deepEqual(calls, [['mongodb://127.0.0.1:27017/lab5_ex1']])

  resolveConnection()
  await result
  assert.equal(settled, true)
})

test('propagates MongoDB connection failures to startup', async () => {
  const connectDatabase = createDatabaseConnection({
    connect: async () => { throw new Error('database unavailable') },
  })

  await assert.rejects(connectDatabase('mongodb://localhost/lab5_ex1'), /database unavailable/)
})

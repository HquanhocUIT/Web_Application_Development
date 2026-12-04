import assert from 'node:assert/strict'
import test from 'node:test'
import { createEndorseReelHandler } from '../src/controllers/reelController.js'

function createResponse() {
  return {
    statusCode: 200,
    body: undefined,
    status(code) {
      this.statusCode = code
      return this
    },
    json(body) {
      this.body = body
      return this
    },
  }
}

test('rejects malformed IDs without querying MongoDB', async () => {
  let updates = 0
  const handler = createEndorseReelHandler({
    Reel: { findByIdAndUpdate: async () => { updates += 1 } },
    isValidId: () => false,
  })
  const response = createResponse()

  await handler({ params: { id: 'invalid' } }, response, () => {})

  assert.equal(response.statusCode, 400)
  assert.deepEqual(response.body, { error: 'Invalid reel ID' })
  assert.equal(updates, 0)
})

test('increments endorsements atomically and returns the updated reel', async () => {
  const calls = []
  const updatedReel = { _id: 'valid-id', endorsements: 5 }
  const handler = createEndorseReelHandler({
    Reel: {
      findByIdAndUpdate: async (...args) => {
        calls.push(args)
        return updatedReel
      },
    },
    isValidId: () => true,
  })
  const response = createResponse()

  await handler({ params: { id: 'valid-id' } }, response, () => {})

  assert.deepEqual(calls, [[
    'valid-id',
    { $inc: { endorsements: 1 } },
    { new: true, runValidators: true },
  ]])
  assert.deepEqual(response.body, updatedReel)
})

test('returns 404 when the reel does not exist', async () => {
  const handler = createEndorseReelHandler({
    Reel: { findByIdAndUpdate: async () => null },
    isValidId: () => true,
  })
  const response = createResponse()

  await handler({ params: { id: 'valid-id' } }, response, () => {})

  assert.equal(response.statusCode, 404)
  assert.deepEqual(response.body, { error: 'Reel not found' })
})

test('forwards database errors to Express error middleware', async () => {
  const databaseError = new Error('database unavailable')
  let forwardedError
  const handler = createEndorseReelHandler({
    Reel: { findByIdAndUpdate: async () => { throw databaseError } },
    isValidId: () => true,
  })

  await handler({ params: { id: 'valid-id' } }, createResponse(), (error) => {
    forwardedError = error
  })

  assert.equal(forwardedError, databaseError)
})

test('concurrent endorse requests use one atomic increment each', async () => {
  const state = { endorsements: 0 }
  const calls = []
  const handler = createEndorseReelHandler({
    Reel: {
      async findByIdAndUpdate(id, update) {
        calls.push([id, update])
        state.endorsements += update.$inc.endorsements
        return { _id: id, ...state }
      },
    },
    isValidId: () => true,
  })
  const requests = Array.from({ length: 100 }, (_, index) => ({
    params: { id: `id-${index}` },
  }))

  await Promise.all(requests.map((request) => (
    handler(request, createResponse(), (error) => { throw error })
  )))

  assert.equal(calls.length, 100)
  assert.equal(state.endorsements, 100)
  assert.ok(calls.every(([, update]) => update.$inc.endorsements === 1))
})

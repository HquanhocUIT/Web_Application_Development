import assert from 'node:assert/strict'
import test from 'node:test'
import {
  migrateLegacyEndorsements,
  normalizeLegacyEndorsements,
} from '../src/services/legacyEndorsements.js'

test('normalizes non-negative numeric and numeric-string legacy likes', () => {
  assert.equal(normalizeLegacyEndorsements(5), 5)
  assert.equal(normalizeLegacyEndorsements('12'), 12)
  assert.equal(normalizeLegacyEndorsements('3.8'), 3)
})

test('uses zero for invalid, negative, and empty legacy likes', () => {
  assert.equal(normalizeLegacyEndorsements('popular'), 0)
  assert.equal(normalizeLegacyEndorsements('-4'), 0)
  assert.equal(normalizeLegacyEndorsements(''), 0)
  assert.equal(normalizeLegacyEndorsements(null), 0)
})

test('migrates legacy likes to endorsements and removes the old field', async () => {
  const writes = []
  const documents = [
    { _id: 'one', likes: '18' },
    { _id: 'two', endorsements: 4, likes: '3' },
    { _id: 'three', likes: 'invalid' },
  ]
  const collection = {
    find(query) {
      assert.deepEqual(query, {
        $or: [
          { likes: { $exists: true } },
          { endorsements: { $exists: false } },
        ],
      })
      return {
        project: () => ({ toArray: async () => documents }),
      }
    },
    async bulkWrite(operations) {
      writes.push(...operations)
      return { modifiedCount: operations.length }
    },
  }

  const migratedCount = await migrateLegacyEndorsements(collection)

  assert.equal(migratedCount, 3)
  assert.deepEqual(writes.map((operation) => operation.updateOne.update), [
    { $set: { endorsements: 18 }, $unset: { likes: '' } },
    { $set: { endorsements: 4 }, $unset: { likes: '' } },
    { $set: { endorsements: 0 }, $unset: { likes: '' } },
  ])
})

test('does not write when no legacy documents need migration', async () => {
  let writes = 0
  const collection = {
    find: () => ({ project: () => ({ toArray: async () => [] }) }),
    bulkWrite: async () => { writes += 1; return { modifiedCount: 0 } },
  }

  assert.equal(await migrateLegacyEndorsements(collection), 0)
  assert.equal(writes, 0)
})

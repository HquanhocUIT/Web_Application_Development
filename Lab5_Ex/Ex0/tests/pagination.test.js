import assert from 'node:assert/strict'
import test from 'node:test'
import { derivePage } from '../src/components/pagination.js'

const clips = Array.from({ length: 14 }, (_, index) => ({ _id: `clip-${index + 1}` }))

test('empty lists derive one page and no visible items', () => {
  assert.deepEqual(derivePage([], 1), {
    currentPage: 1,
    totalPages: 1,
    visibleItems: [],
  })
})

test('page size defaults to six and slices the first page during derivation', () => {
  const result = derivePage(clips, 1)

  assert.equal(result.totalPages, 3)
  assert.deepEqual(result.visibleItems, clips.slice(0, 6))
})

test('later pages contain only their corresponding items', () => {
  const result = derivePage(clips, 2)

  assert.equal(result.currentPage, 2)
  assert.deepEqual(result.visibleItems, clips.slice(6, 12))
})

test('page values are clamped when the list becomes shorter', () => {
  const result = derivePage(clips.slice(0, 4), 3)

  assert.equal(result.totalPages, 1)
  assert.equal(result.currentPage, 1)
  assert.deepEqual(result.visibleItems, clips.slice(0, 4))
})

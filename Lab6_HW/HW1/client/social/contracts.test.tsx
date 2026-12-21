import { expect, test } from 'vitest'
import { demoPosts, demoStories } from './demo.js'
import { feedControlsSchema, filterDemoPosts, selectedStory } from './contracts.js'

test('fictional demo data has unique stable IDs, local media and no network or backend identity claims', () => {
  expect(new Set(demoPosts.map((post) => post._id)).size).toBe(demoPosts.length)
  expect(new Set(demoStories.map((story) => story._id)).size).toBe(demoStories.length)
  expect(demoPosts.every((post) => post.media.startsWith('/demo/'))).toBe(true)
  expect(demoStories.every((story) => story.body.toLowerCase().includes('fictional'))).toBe(true)
})

test('story selection and feed controls reject invalid user values and unknown fields', () => {
  expect(selectedStory(demoStories, '../unknown')).toBeNull()
  expect(selectedStory(demoStories, 'unknown-story')).toBeNull()
  expect(selectedStory(demoStories, demoStories[0]?._id)?._id).toBe(demoStories[0]?._id)
  for (const patch of [{ mode: 'live' }, { topic: 'unknown' }, { search: 'x'.repeat(101) }, { savedOnly: 'yes' }, { extra: true }]) {
    expect(feedControlsSchema.safeParse({ mode: 'demo', topic: 'all', search: '', savedOnly: false, ...patch }).success).toBe(false)
  }
})

test('demo filtering combines category, saved state and case-insensitive search without mutating source', () => {
  const controls = { mode: 'demo' as const, topic: 'all' as const, savedOnly: false, search: '  MIRA  ' }
  expect(filterDemoPosts(demoPosts, controls, new Set()).map((post) => post.author.name)).toEqual(['Mira Park'])
  expect(filterDemoPosts(demoPosts, { ...controls, search: '', savedOnly: true }, new Set())).toEqual([])
  const saved = new Set([demoPosts[0]?._id ?? ''])
  expect(filterDemoPosts(demoPosts, { ...controls, search: '', savedOnly: true }, saved)).toHaveLength(1)
  expect(filterDemoPosts(demoPosts, { ...controls, search: '', topic: 'creativity' }, saved)[0]?.author.name).toBe('Theo Lane')
  expect(demoPosts).toHaveLength(3)
})

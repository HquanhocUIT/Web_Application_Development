import { describe, expect, test } from 'vitest'
import { normalizeSnapshot } from './contracts'
import { match, snapshot } from './test-helpers'

describe('canonical snapshot trust boundary', () => {
  test('supports long-running feeds using safe integer versions', () => {
    expect(normalizeSnapshot(snapshot({ version: 1_000_000 })).version).toBe(1_000_000)
    expect(() => normalizeSnapshot(snapshot({ version: Number.MAX_SAFE_INTEGER + 1 }))).toThrow()
  })
  test('deduplicates, keeps highest revision, orders results and preserves inputs', () => {
    const original = snapshot({ matches: [match({ id: 'm2', sequence: 2 }), match({ revision: 2, score: { home: 1, away: 1 } }), match(), match()] })
    const copy = structuredClone(original)
    const parsed = normalizeSnapshot(original)
    expect(parsed.matches.map((m) => [m.id, m.revision])).toEqual([['m1', 2], ['m2', 1]])
    expect(original).toEqual(copy)
  })
  test('rejects conflicting revisions and identity mutation', () => {
    expect(() => normalizeSnapshot(snapshot({ matches: [match(), match({ score: { home: 4, away: 0 } })] }))).toThrow('Conflicting')
    expect(() => normalizeSnapshot(snapshot({ matches: [match(), match({ revision: 2, season: '2025-26' })] }))).toThrow('identity')
  })
  test('equal final sequences are ambiguous only within selected team/season/league', () => {
    expect(() => normalizeSnapshot(snapshot({ matches: [match(), match({ id: 'm2' })] }))).toThrow('Ambiguous')
    expect(normalizeSnapshot(snapshot({ matches: [match(), match({ id: 'm2', season: '2025-26' })] })).matches).toHaveLength(2)
  })
  test.each([
    match({ score: null }), match({ score: { home: -1, away: 0 } }), match({ score: { home: 0.5, away: 0 } }),
    match({ kickoff: 'not a date' }), match({ kickoff: '2030-01-01T00:00:00Z' }), match({ home: match().away }),
  ])('rejects malformed/future final results %#', (invalid) => {
    expect(() => normalizeSnapshot(snapshot({ matches: [invalid] }))).toThrow()
  })
  test('accepts a future scheduled match but rejects unknown payload properties', () => {
    expect(normalizeSnapshot(snapshot({ matches: [match({ kickoff: '2030-01-01T00:00:00Z', status: 'scheduled', score: null })] })).matches).toHaveLength(1)
    expect(() => normalizeSnapshot({ ...snapshot(), token: 'not allowed' })).toThrow()
  })
  test('bounds input arrays and rejects duplicate Story identity', () => {
    expect(() => normalizeSnapshot(snapshot({ matches: Array.from({ length: 2001 }, () => match()) }))).toThrow()
    const story = { _id: 's1', matchId: 'm1', title: 'Stay together', author: 'Demo fan', body: 'Fictional reaction', tone: 'sage' as const }
    expect(() => normalizeSnapshot(snapshot({ stories: [story, story] }))).toThrow('Duplicate Story')
  })
})

import { expect, test } from 'vitest'
import { normalizeSnapshot, type Match } from './contracts'
import { consecutiveLosses, outcome, recentResults, type Outcome } from './streak'
import { match, snapshot, team, opponent } from './test-helpers'

function results(outcomes: Outcome[]): Match[] {
  return outcomes.map((value, index) => match({ id: `m${index}`, sequence: index, score: { home: value === 'W' ? 2 : 0, away: value === 'D' ? 0 : 1 } }))
}
test.each<[Outcome[], number]>([
  [[], 999], [['L'], 1], [['L', 'L', 'L'], 3], [['L', 'W', 'L'], 1],
  [['L', 'D', 'L'], 1], [['L', 'L', 'D'], 0], [['L', 'W'], 0],
])('final sequence %j derives exact losses %i', (sequence, expected) => {
  expect(consecutiveLosses(normalizeSnapshot(snapshot({ matches: results(sequence) })))).toEqual({ count: expected, certainty: 'exact' })
})
test.each(['live', 'scheduled', 'postponed', 'abandoned', 'void'] as const)('ignores %s match without resetting final streak', (status) => {
  const matches = [...results(['L', 'L']), match({ id: 'unfinished', sequence: 3, status, score: { home: 9, away: 0 } })]
  expect(consecutiveLosses(normalizeSnapshot(snapshot({ matches }))).count).toBe(2)
})
test('duplicates, reversed arrival and latest correction recompute the run', () => {
  const matches = results(['W', 'L', 'L'])
  const last = matches[2]
  if (!last) throw new Error('Missing test result')
  expect(consecutiveLosses(normalizeSnapshot(snapshot({ matches: [...matches.slice().reverse(), ...matches] }))).count).toBe(2)
  const data = normalizeSnapshot(snapshot({ matches: [...matches, { ...last, revision: 2, score: { home: 1, away: 1 } }] }))
  expect(consecutiveLosses(data).count).toBe(0)
  expect(consecutiveLosses(normalizeSnapshot({ ...data, matches: data.matches.filter((m) => m.id !== last.id) })).count).toBe(1)
})
test('new season, other competitions and other clubs cannot extend streak', () => {
  const data = normalizeSnapshot(snapshot({ matches: [
    match({ season: '2025-26' }), match({ id: 'cup', competition: 'cup' }),
    match({ id: 'other', home: opponent, away: { ...team, id: 'another-club' } }),
  ] }))
  expect(consecutiveLosses(data)).toEqual({ count: 0, certainty: 'exact' })
})
test('away perspective, draws and non-final outcomes', () => {
  expect(outcome(match({ home: opponent, away: team }), team.id)).toBe('W')
  expect(outcome(match({ home: opponent, away: team, score: { home: 2, away: 1 } }), team.id)).toBe('L')
  expect(outcome(match({ score: { home: 1, away: 1 } }), team.id)).toBe('D')
  expect(outcome(match({ status: 'postponed', score: null }), team.id)).toBeNull()
  expect(outcome(match(), 'not-in-match')).toBeNull()
})
test('incomplete all-loss history is lower bound, empty is unknown, observed reset is exact', () => {
  expect(consecutiveLosses(snapshot({ historyComplete: false }))).toEqual({ count: 0, certainty: 'unknown' })
  expect(consecutiveLosses(snapshot({ historyComplete: false, matches: results(['L', 'L']) }))).toEqual({ count: 2, certainty: 'lower-bound' })
  expect(consecutiveLosses(snapshot({ historyComplete: false, matches: results(['D', 'L', 'L']) }))).toEqual({ count: 2, certainty: 'exact' })
})
test('long runs are pure, newest first, and recent-results limit is respected', () => {
  const data = normalizeSnapshot(snapshot({ matches: results(Array.from({ length: 300 }, () => 'L')) }))
  const copy = structuredClone(data)
  expect(consecutiveLosses(data).count).toBe(300)
  expect(recentResults(data).map((m) => m.sequence)).toEqual([299, 298, 297, 296, 295])
  expect(data).toEqual(copy)
})

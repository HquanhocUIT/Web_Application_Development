import { expect, test } from 'vitest'
import { summarizeStandings, validateTable } from './standings'
import type { LeagueTable } from './contracts'
import { snapshot, team } from './test-helpers'

export function table(size = 6, position = 5): LeagueTable {
  return { competition: 'harbour', season: '2026-27', asOf: '2026-12-24T15:00:00Z', label: 'Round 8', complete: true,
    rows: Array.from({ length: size }, (_, i) => ({ team: i === size - 1 && position <= size ? team : { id: `t${i}`, name: `Club ${i}`, shortName: `C${i}` },
      position: position <= size ? (i === size - 1 ? position : i + 1 === position ? size : i + 1) : i + 1, played: 1, won: 0, drawn: 1, lost: 0, goalsFor: 1, goalsAgainst: 1, points: 1 })) }
}
test.each([20, 18, 6, 2])('second bottom uses N-1 in a %i-team league', (n) => {
  const result = summarizeStandings(snapshot({ table: table(n, n - 1) }))
  expect(result.secondBottom?.position).toBe(n - 1)
  expect(result.isSecondBottom).toBe(true)
})
test('actual club position is retained when last, first or not in table', () => {
  expect(summarizeStandings(snapshot({ table: table(6, 6) })).isSecondBottom).toBe(false)
  expect(summarizeStandings(snapshot({ table: table(6, 1) })).position).toBe(1)
  expect(summarizeStandings(snapshot({ table: table(6, 9) })).position).toBeNull()
  expect(summarizeStandings(snapshot({ table: table(1, 1) })).secondBottom).toBeNull()
})
test.each([[6, 5, 1], [3, 5, -2], [5, 5, 0]])('prior %i -> current %i gives signed delta %i', (before, current, delta) => {
  const reference = { ...table(6, before), asOf: '2026-12-17T15:00:00Z', label: 'Previous completed round' }
  const result = summarizeStandings(snapshot({ table: table(6, current), reference }))
  expect(result.delta).toBe(delta)
  expect(result.referenceLabel).toBe('Previous completed round')
})
test('missing/incompatible/partial/future reference never invents zero delta', () => {
  const base = table()
  expect(summarizeStandings(snapshot({ table: base })).delta).toBeNull()
  for (const reference of [base, { ...base, season: '2025-26' }, { ...base, competition: 'other' },
    { ...base, complete: false }, { ...base, asOf: '2027-01-01T00:00:00Z' }, table(5, 5)]) {
    expect(summarizeStandings(snapshot({ table: base, reference })).delta).toBeNull()
  }
  expect(summarizeStandings(snapshot({ table: { ...base, complete: false } })).secondBottom).toBeNull()
  expect(summarizeStandings(snapshot({ table: { ...base, season: 'other' } })).table).toBeNull()
})
test('official rank wins over point ties; input is immutable and sorted by rank', () => {
  const base = table()
  base.rows.reverse()
  const before = structuredClone(base)
  expect(validateTable(base).rows.map((r) => r.position)).toEqual([1, 2, 3, 4, 5, 6])
  expect(base).toEqual(before)
})
test('duplicate IDs/ranks, missing ranks and invalid match totals fail closed', () => {
  const base = table()
  const first = base.rows[0]
  if (!first) throw new Error('Missing fixture row')
  expect(() => validateTable({ ...base, rows: [first, first] })).toThrow('Duplicate')
  expect(() => validateTable({ ...base, rows: [first, { ...first, team, position: 3 }] })).toThrow('Incomplete')
  expect(() => validateTable({ ...base, rows: [{ ...first, played: 4 }] })).toThrow()
})

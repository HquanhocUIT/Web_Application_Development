import type { Match, Snapshot, Team } from './contracts'

export const team: Team = { id: 'man-dan', name: 'Man Dan FC', shortName: 'MDF' }
export const opponent: Team = { id: 'northbridge', name: 'Northbridge Athletic', shortName: 'NBA' }
export function match(overrides: Partial<Match> = {}): Match {
  return { id: 'm1', competition: 'harbour', season: '2026-27', revision: 1, sequence: 1,
    kickoff: '2026-12-01T15:00:00Z', home: team, away: opponent, status: 'final', score: { home: 0, away: 1 }, ...overrides }
}
export function snapshot(overrides: Partial<Snapshot> = {}): Snapshot {
  return { schemaVersion: 1, version: 1, mode: 'demo', source: 'Fictional test fixture', asOf: '2026-12-24T18:00:00Z',
    competition: 'harbour', leagueName: 'Harbour League', season: '2026-27', team, historyComplete: true,
    matches: [], table: null, reference: null, stories: [], ...overrides }
}

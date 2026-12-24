import { isSelectedMatch, type Match, type Snapshot } from './contracts'

export type Outcome = 'W' | 'D' | 'L'
export interface Streak { count: number; certainty: 'exact' | 'lower-bound' | 'unknown' }

export function outcome(match: Match, teamId: string): Outcome | null {
  if (match.status !== 'final' || !match.score || (match.home.id !== teamId && match.away.id !== teamId)) return null
  const ours = match.home.id === teamId ? match.score.home : match.score.away
  const theirs = match.home.id === teamId ? match.score.away : match.score.home
  return ours === theirs ? 'D' : ours > theirs ? 'W' : 'L'
}

/** Input must have crossed normalizeSnapshot; do not count notification deliveries. */
export function consecutiveLosses(data: Snapshot): Streak {
  const finals = data.matches.filter((m) => isSelectedMatch(m, data) && m.status === 'final').sort((a, b) => b.sequence - a.sequence)
  let count = 0
  for (const match of finals) {
    if (outcome(match, data.team.id) !== 'L') return { count, certainty: 'exact' }
    count++
  }
  return { count, certainty: data.historyComplete ? 'exact' : count > 0 ? 'lower-bound' : 'unknown' }
}

export function recentResults(data: Snapshot, limit = 5): Match[] {
  return data.matches.filter((m) => isSelectedMatch(m, data) && m.status === 'final').sort((a, b) => b.sequence - a.sequence).slice(0, limit)
}

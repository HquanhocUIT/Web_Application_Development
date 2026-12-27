import { z } from 'zod'

const id = z.string().regex(/^[a-zA-Z0-9][a-zA-Z0-9_./-]{0,79}$/)
const text = z.string().trim().min(1).max(160)
const timestamp = z.iso.datetime()
const count = z.number().int().min(0).max(100_000)
const revision = z.number().int().min(0).max(Number.MAX_SAFE_INTEGER)
export const teamSchema = z.object({ id, name: text, shortName: z.string().trim().min(1).max(5) }).strict()
export const matchSchema = z.object({
  id, competition: id, season: id,
  revision,
  sequence: count,
  kickoff: timestamp,
  home: teamSchema,
  away: teamSchema,
  status: z.enum(['scheduled', 'live', 'final', 'postponed', 'abandoned', 'void']),
  score: z.object({ home: count, away: count }).strict().nullable(),
}).strict().superRefine((match, ctx) => {
  if (match.home.id === match.away.id) ctx.addIssue({ code: 'custom', message: 'A team cannot play itself.' })
  if (match.status === 'final' && !match.score) ctx.addIssue({ code: 'custom', message: 'Final results require scores.' })
})
export const tableSchema = z.object({
  competition: id, season: id, asOf: timestamp,
  label: text, complete: z.boolean(),
  rows: z.array(z.object({
    team: teamSchema,
    position: z.number().int().min(1).max(100),
    played: count, won: count, drawn: count, lost: count,
    goalsFor: count, goalsAgainst: count,
    // Official points may include league deductions.
    points: z.number().int().min(-1000).max(100_000),
  }).strict().refine((row) => row.played === row.won + row.drawn + row.lost, 'Inconsistent match totals.')).max(100),
}).strict()
export const storySchema = z.object({
  _id: id, matchId: id,
  author: text, title: text,
  body: z.string().trim().min(1).max(2000),
  tone: z.enum(['sage', 'amber', 'rose']),
}).strict()
export const snapshotSchema = z.object({
  schemaVersion: z.literal(1),
  version: revision,
  mode: z.enum(['demo', 'live']),
  source: text, asOf: timestamp,
  competition: id, leagueName: text, season: id,
  team: teamSchema,
  historyComplete: z.boolean(),
  matches: z.array(matchSchema).max(2000),
  table: tableSchema.nullable(),
  reference: tableSchema.nullable(),
  stories: z.array(storySchema).max(50),
}).strict()

export type Team = z.infer<typeof teamSchema>
export type Match = z.infer<typeof matchSchema>
export type LeagueTable = z.infer<typeof tableSchema>
export type Story = z.infer<typeof storySchema>
export type Snapshot = z.infer<typeof snapshotSchema>

/** Pure canonicalization: complete snapshots replace state; no notification counters. */
export function normalizeSnapshot(input: unknown): Snapshot {
  const data = snapshotSchema.parse(input)
  const matches = new Map<string, Match>()
  for (const match of data.matches) {
    const previous = matches.get(match.id)
    if (previous) {
      if (previous.competition !== match.competition || previous.season !== match.season || previous.home.id !== match.home.id || previous.away.id !== match.away.id) {
        throw new Error('Match identity changed.')
      }
      if (previous.revision === match.revision && JSON.stringify(previous) !== JSON.stringify(match)) throw new Error('Conflicting match revision.')
    }
    if (!previous || match.revision > previous.revision) matches.set(match.id, match)
  }
  const canonical = [...matches.values()].sort((a, b) => a.sequence - b.sequence || a.id.localeCompare(b.id))
  const sequences = new Set<number>()
  for (const match of canonical.filter((m) => isSelectedMatch(m, data) && m.status === 'final')) {
    if (sequences.has(match.sequence)) throw new Error('Ambiguous final match order.')
    if (Date.parse(match.kickoff) > Date.parse(data.asOf)) throw new Error('Future result cannot be final.')
    sequences.add(match.sequence)
  }
  const storyIds = new Set<string>()
  for (const story of data.stories) {
    if (storyIds.has(story._id)) throw new Error('Duplicate Story ID.')
    storyIds.add(story._id)
  }
  return { ...data, matches: canonical }
}

export function isSelectedMatch(match: Match, selection: Pick<Snapshot, 'team' | 'competition' | 'season'>): boolean {
  return match.competition === selection.competition && match.season === selection.season && (match.home.id === selection.team.id || match.away.id === selection.team.id)
}

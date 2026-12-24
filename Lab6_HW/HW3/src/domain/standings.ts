import { tableSchema, type LeagueTable, type Snapshot } from './contracts'

export function validateTable(value: unknown): LeagueTable {
  const table = tableSchema.parse(value)
  const ids = new Set(table.rows.map((r) => r.team.id))
  const ranks = new Set(table.rows.map((r) => r.position))
  if (ids.size !== table.rows.length || ranks.size !== table.rows.length) throw new Error('Duplicate table club or rank.')
  if (table.complete && !table.rows.every((row) => row.position <= table.rows.length)) throw new Error('Incomplete official positions.')
  return { ...table, rows: table.rows.slice().sort((a, b) => a.position - b.position) }
}

export interface StandingSummary {
  table: LeagueTable | null
  position: number | null
  secondBottom: LeagueTable['rows'][number] | null
  isSecondBottom: boolean | null
  delta: number | null
  referenceLabel: string | null
}

export function summarizeStandings(data: Snapshot): StandingSummary {
  const unknown: StandingSummary = { table: null, position: null, secondBottom: null, isSecondBottom: null, delta: null, referenceLabel: null }
  if (!data.table) return unknown
  const table = validateTable(data.table)
  if (table.competition !== data.competition || table.season !== data.season || Date.parse(table.asOf) > Date.parse(data.asOf)) return unknown
  const current = table.rows.find((r) => r.team.id === data.team.id)
  const secondBottom = table.complete && table.rows.length >= 2 ? table.rows.find((r) => r.position === table.rows.length - 1) ?? null : null
  let delta: number | null = null
  let referenceLabel: string | null = null
  if (data.reference) {
    const reference = validateTable(data.reference)
    const compatible = reference.complete && table.complete && reference.competition === table.competition && reference.season === table.season &&
      Date.parse(reference.asOf) < Date.parse(table.asOf) && reference.rows.length === table.rows.length &&
      reference.rows.every((r) => table.rows.some((t) => t.team.id === r.team.id))
    const previous = reference.rows.find((r) => r.team.id === data.team.id)
    if (compatible && previous && current) { delta = previous.position - current.position; referenceLabel = reference.label }
  }
  return { table, position: current?.position ?? null, secondBottom, isSecondBottom: current && secondBottom ? current.team.id === secondBottom.team.id : null, delta, referenceLabel }
}

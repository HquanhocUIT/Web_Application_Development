import { expect, test, vi } from 'vitest'
import { createFootballProvider } from './football'
import { FeedError } from '../application/ports'
import { snapshot } from '../domain/test-helpers'
import { readFileSync } from 'node:fs'
import { normalizeSnapshot } from '../domain/contracts'
import { consecutiveLosses } from '../domain/streak'
import { summarizeStandings } from '../domain/standings'

const now = () => Date.parse('2026-12-25T12:00:00Z')
const signal = () => new AbortController().signal
test('shipped fictional fixture validates and agrees with streak, table and reference', () => {
  const data = normalizeSnapshot(JSON.parse(readFileSync('public/demo/football.json', 'utf8')))
  expect(data.mode).toBe('demo')
  expect(consecutiveLosses(data)).toEqual({ count: 3, certainty: 'exact' })
  expect(summarizeStandings(data)).toMatchObject({ position: 5, isSecondBottom: true, delta: -1 })
  const finals = data.matches.filter((m) => m.status === 'final')
  expect(finals).toHaveLength(8)
  expect(data.table?.rows.find((r) => r.team.id === data.team.id)?.played).toBe(finals.length)
})
function json(value: unknown, init: ResponseInit = {}): Response {
  return new Response(JSON.stringify(value), { ...init, headers: { 'content-type': 'application/json', ...init.headers } })
}
test('demo and live use fixed endpoints, validated mode, bounded safe request options', async () => {
  const request = vi.fn<typeof fetch>().mockResolvedValue(json(snapshot()))
  const abort = signal()
  expect((await createFootballProvider('demo', request, now).load(abort)).mode).toBe('demo')
  expect(request).toHaveBeenCalledWith('/demo/football.json', expect.objectContaining({ signal: abort, redirect: 'error', credentials: 'omit', cache: 'no-store' }))
  request.mockResolvedValue(json(snapshot({ mode: 'live' })))
  expect((await createFootballProvider('live', request, now).load(signal())).mode).toBe('live')
  expect(request.mock.calls[1]?.[0]).toBe('/api/football')
})
test.each([401, 403, 500, 503])('HTTP %i becomes a safe error without server response contents', async (status) => {
  const request = vi.fn<typeof fetch>().mockResolvedValue(new Response('sensitive upstream response', { status }))
  await expect(createFootballProvider('live', request, now).load(signal())).rejects.toThrow('unavailable')
})
test('429 Retry-After is bounded and date headers are supported', async () => {
  for (const [header, expected] of [['999999', 300_000], ['30', 30_000], ['Fri, 25 Dec 2026 12:00:20 GMT', 20_000], ['invalid', 0]] as const) {
    const request = vi.fn<typeof fetch>().mockResolvedValue(new Response('', { status: 429, headers: { 'Retry-After': header } }))
    try { await createFootballProvider('live', request, now).load(signal()); expect.fail('Expected 429') }
    catch (error) { expect(error).toBeInstanceOf(FeedError); if (error instanceof FeedError) expect(error.retryAfterMs).toBe(expected) }
  }
})
test.each([
  () => new Response('<html>wrong route</html>', { headers: { 'content-type': 'text/html' } }),
  () => json({ malformed: true }),
  () => json(snapshot({ mode: 'live' })),
  () => json(snapshot({ asOf: '2030-01-01T00:00:00Z' })),
  () => json(snapshot(), { headers: { 'content-length': '3000000' } }),
  () => new Response(' '.repeat(2 * 1024 * 1024 + 1), { headers: { 'content-type': 'application/json' } }),
])('rejects non-JSON/malformed/mismatched/future/oversized payload %#', async (response) => {
  await expect(createFootballProvider('demo', vi.fn<typeof fetch>().mockResolvedValue(response()), now).load(signal())).rejects.toThrow()
})
test('aborts are propagated to fetch and are not replaced with fake demo data', async () => {
  const request = vi.fn<typeof fetch>().mockRejectedValue(new DOMException('Aborted', 'AbortError'))
  await expect(createFootballProvider('live', request, now).load(signal())).rejects.toThrow('Aborted')
  expect(request).toHaveBeenCalledTimes(1)
})

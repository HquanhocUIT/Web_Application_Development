import { normalizeSnapshot, type Snapshot } from '../domain/contracts'
import { summarizeStandings } from '../domain/standings'
import { FeedError, type FootballProvider } from '../application/ports'

const MAX_BYTES = 2 * 1024 * 1024

export function createFootballProvider(mode: 'demo' | 'live', request: typeof fetch = fetch, now: () => number = Date.now): FootballProvider {
  // Endpoints are fixed, same-origin and read-only. No browser-controlled upstream.
  const endpoint = mode === 'live' ? '/api/football' : '/demo/football.json'
  return { async load(signal): Promise<Snapshot> {
    const response = await request(endpoint, { signal, credentials: 'omit', cache: 'no-store', redirect: 'error', headers: { Accept: 'application/json' } })
    if (!response.ok) {
      const header = response.headers.get('retry-after')
      const seconds = header && /^\d+$/.test(header) ? Number(header) * 1000 : header ? Date.parse(header) - now() : 0
      const retryAfter = Number.isFinite(seconds) ? Math.max(0, Math.min(seconds, 300_000)) : 0
      throw new FeedError(response.status === 429 ? 'The feed is busy. Automatic retry will wait.' : 'The football feed is unavailable. Please retry.', retryAfter)
    }
    if (!response.headers.get('content-type')?.toLowerCase().includes('application/json')) throw new FeedError('The feed did not return football JSON.')
    if (Number(response.headers.get('content-length')) > MAX_BYTES) throw new FeedError('The football feed is too large.')
    const reader = response.body?.getReader()
    if (!reader) throw new FeedError('The football feed is empty.')
    const chunks: Uint8Array[] = []
    let length = 0
    try {
      while (true) {
        const next = await reader.read()
        if (next.done) break
        length += next.value.byteLength
        if (length > MAX_BYTES) { await reader.cancel(); throw new FeedError('The football feed is too large.') }
        chunks.push(next.value)
      }
    } finally { reader.releaseLock() }
    const bytes = new Uint8Array(length)
    let offset = 0
    for (const chunk of chunks) { bytes.set(chunk, offset); offset += chunk.byteLength }
    let data: Snapshot
    try {
      data = normalizeSnapshot(JSON.parse(new TextDecoder().decode(bytes)))
      // Reject malformed official tables before exposing a partially usable snapshot.
      summarizeStandings(data)
    } catch { throw new FeedError('The football feed failed validation. Previous results are retained.') }
    if (data.mode !== mode) throw new FeedError('The feed mode does not match configuration.')
    if (Date.parse(data.asOf) > now() + 5000) throw new FeedError('The feed source timestamp is in the future.')
    return data
  } }
}

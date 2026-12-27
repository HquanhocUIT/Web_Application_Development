import type { Snapshot } from '../domain/contracts'
import { FeedError, type FootballProvider } from './ports'

export interface FeedState {
  data: Snapshot | null
  status: 'loading' | 'ready' | 'error'
  refreshing: boolean
  error: string
  stale: boolean
  checkedAt: number | null
  retryAt: number | null
  paused: boolean
}
export const initialFeed: FeedState = { data: null, status: 'loading', refreshing: false, error: '', stale: false, checkedAt: null, retryAt: null, paused: false }

/** Lifecycle/revision ideas adapted from HW1 startFeedSync; no auth/feed coupling. */
export function startFootballFeed(provider: FootballProvider, onChange: (state: FeedState) => void, {
  refreshMs = 30_000, now = Date.now, random = Math.random, active: initiallyActive = true,
}: { refreshMs?: number; now?: () => number; random?: () => number; active?: boolean } = {}) {
  let state = { ...initialFeed }
  let disposed = false
  let active = initiallyActive
  let generation = 0
  let current: AbortController | null = null
  let timer: ReturnType<typeof setTimeout> | undefined
  let failures = 0
  const publish = (patch: Partial<FeedState>) => {
    if (disposed) return
    state = { ...state, ...patch }
    state.stale = !!state.data && state.data.mode === 'live' && now() - Date.parse(state.data.asOf) > 120_000
    onChange(state)
  }
  async function refresh() {
    if (disposed || !active || current) return
    // Automatic and manual refresh both respect an upstream backoff window.
    if (state.retryAt && now() < state.retryAt) return
    clearTimeout(timer)
    const run = ++generation
    const abort = new AbortController()
    current = abort
    const timeout = setTimeout(() => abort.abort(), 10_000)
    publish({ status: state.data ? 'ready' : 'loading', refreshing: true, error: '', retryAt: null })
    let wait = refreshMs
    try {
      const interrupted = new Promise<never>((_, reject) => abort.signal.addEventListener('abort', () => reject(new FeedError('The football feed timed out. Please retry.')), { once: true }))
      const next = await Promise.race([provider.load(abort.signal), interrupted])
      if (disposed || run !== generation) return
      if (state.data) {
        const sameScope = next.competition === state.data.competition && next.season === state.data.season && next.team.id === state.data.team.id
        if (Date.parse(next.asOf) < Date.parse(state.data.asOf) || (sameScope && next.version < state.data.version)) throw new FeedError('An older feed snapshot was ignored.')
        if (sameScope && next.version === state.data.version && JSON.stringify(next) !== JSON.stringify(state.data)) throw new FeedError('A conflicting feed revision was ignored.')
        if (sameScope) {
          const previous = new Map(state.data.matches.map((match) => [match.id, match]))
          if (next.matches.some((match) => {
            const before = previous.get(match.id)
            return before && (match.revision < before.revision ||
              (match.revision === before.revision && JSON.stringify(match) !== JSON.stringify(before)))
          })) throw new FeedError('An older or conflicting match revision was ignored.')
        }
      }
      failures = 0
      publish({ data: next, status: 'ready', refreshing: false, error: '', checkedAt: now(), retryAt: null })
    } catch (error) {
      if (disposed || run !== generation) return
      failures++
      wait = Math.min(300_000, Math.max(refreshMs * 2 ** Math.min(failures - 1, 5) * (1 + random() * 0.2), error instanceof FeedError ? error.retryAfterMs : 0))
      publish({ status: state.data ? 'ready' : 'error', refreshing: false,
        error: error instanceof FeedError ? error.message : 'The football feed could not be refreshed. Please retry.', retryAt: now() + wait })
    } finally {
      clearTimeout(timeout)
      abort.abort()
      if (!disposed && run === generation) {
        current = null
        if (active) timer = setTimeout(() => { void refresh() }, wait)
      }
    }
  }
  publish({ paused: !active })
  void refresh()
  return {
    refresh,
    setActive(value: boolean) {
      if (disposed || active === value) return
      active = value
      publish({ paused: !value })
      if (!value) {
        generation++
        clearTimeout(timer)
        current?.abort()
        current = null
        publish({ refreshing: false })
      } else if (state.retryAt && state.retryAt > now()) {
        publish({})
        timer = setTimeout(() => { void refresh() }, state.retryAt - now())
      } else { void refresh() }
    },
    dispose() { if (disposed) return; disposed = true; generation++; clearTimeout(timer); current?.abort(); current = null },
  }
}

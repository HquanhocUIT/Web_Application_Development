import { deltaResponseSchema, feedResponseSchema, postEventSchema, type Post } from '../../shared/contracts.js'
import type { GetToken } from '../upload/api.js'
import { InvalidCursorError, mergeFeedPosts, type FeedApi } from './feed-api.js'

export type RealtimeState = 'connecting' | 'connected' | 'disconnected' | 'polling' | 'error'
export interface RealtimeLease { dispose(): void }
export interface RealtimeOptions {
  uid: string; getToken: GetToken; signal: AbortSignal
  onNotification(value: unknown): void; onState(state: RealtimeState): void
}
export type ConnectRealtime = (options: RealtimeOptions) => Promise<RealtimeLease | null>
export interface SyncSnapshot {
  items: Post[]; cursor: string | null; status: 'idle' | 'loading' | 'ready' | 'more' | 'error'
  error: string; realtime: RealtimeState
}
export const emptyFeed: SyncSnapshot = { items: [], cursor: null, status: 'idle', error: '', realtime: 'polling' }

// Snapshot watermarks and durable REST revisions are authoritative; event revisions are only hints.
export function startFeedSync({ api, connect, onChange, onReset, pollMs = 15_000 }: {
  api: FeedApi; connect?: (callbacks: Pick<RealtimeOptions, 'signal' | 'onNotification' | 'onState'>) => Promise<RealtimeLease | null>
  onChange(snapshot: SyncSnapshot): void; onReset?(): void; pollMs?: number
}) {
  const abort = new AbortController()
  let state: SyncSnapshot = { ...emptyFeed, status: 'loading', realtime: connect ? 'connecting' : 'polling' }
  let watermark: string | null = null
  let disposed = false
  let busy = false
  let dirty = false
  let more = false
  let resets = 0
  let lease: RealtimeLease | null = null
  const publish = (patch: Partial<SyncSnapshot>) => { if (!disposed) { state = { ...state, ...patch }; onChange(state) } }
  const wake = () => { if (!disposed) { dirty = true; queueMicrotask(() => { void pump() }) } }
  async function baseline(reset = false) {
    const result = feedResponseSchema.parse(await api.list(null, abort.signal))
    if (disposed) return
    if (reset) onReset?.()
    watermark = result.syncCursor
    publish({ items: mergeFeedPosts(result.items), cursor: result.nextCursor, status: 'ready', error: '' })
    dirty = true
  }
  async function pump() {
    if (disposed || busy || watermark === null) return
    busy = true
    try {
      // Bound each batch; polling resumes larger backlogs without an unbounded event loop.
      for (let page = 0; page < 20 && dirty && !disposed && api.delta; page++) {
        dirty = false
        const after = watermark
        const result = deltaResponseSchema.parse(await api.delta(after, abort.signal))
        if (disposed) return
        const next = Number(result.syncCursor)
        if (next < Number(after) || (result.hasMore && next <= Number(after)) || result.items.some((post, index) => post.revision <= Number(after) || post.revision > next || (index > 0 && post.revision <= (result.items[index - 1]?.revision ?? 0)))) throw new Error('Invalid delta ordering.')
        watermark = result.syncCursor
        publish({ items: mergeFeedPosts(state.items, result.items), error: '' })
        dirty ||= result.hasMore
      }
      if (more && state.cursor && !disposed) {
        more = false
        publish({ status: 'more' })
        const result = feedResponseSchema.parse(await api.list(state.cursor, abort.signal))
        if (!disposed) publish({ items: mergeFeedPosts(state.items, result.items), cursor: result.nextCursor, status: 'ready', error: '' })
        // Pagination snapshots never replace the applied delta watermark.
      }
    } catch (error) {
      if (!disposed) {
        if (error instanceof InvalidCursorError && resets++ === 0) {
          try { await baseline(true) } catch { publish({ status: 'error', error: 'The feed could not reset. Refresh to try again.' }) }
        } else publish({ status: state.status === 'more' ? 'error' : state.status, error: 'New changes could not be loaded. Refresh to try again; automatic retries continue.' })
      }
    } finally { busy = false }
  }
  publish({})
  if (connect) void connect({ signal: abort.signal,
    onNotification(value) { if (postEventSchema.safeParse(value).success) wake() },
    onState(realtime) { publish({ realtime }); if (realtime === 'connected') wake() },
  }).then((next) => { if (disposed) next?.dispose(); else { lease = next; if (!next) publish({ realtime: 'polling' }); wake() } }).catch(() => publish({ realtime: 'error' }))
  busy = true
  void baseline().catch(() => publish({ status: 'error', error: 'The community feed could not be loaded. Try again.' }))
    .finally(() => { busy = false; if (!disposed) void pump() })
  const timer = setInterval(wake, pollMs)
  return {
    loadMore() { if (!disposed && state.cursor) { more = true; void pump() } },
    dispose() { if (disposed) return; disposed = true; clearInterval(timer); abort.abort(); lease?.dispose() },
  }
}

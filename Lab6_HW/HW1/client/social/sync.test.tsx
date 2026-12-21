import { afterEach, expect, test, vi } from 'vitest'
import type { FeedResponse, Post } from '../../shared/contracts.js'
import { createFeedApi, InvalidCursorError, type FeedApi } from './feed-api.js'
import { startFeedSync, type RealtimeOptions, type SyncSnapshot } from './sync.js'

const cleanups: Array<() => void> = []
afterEach(() => { cleanups.splice(0).forEach((dispose) => dispose()); vi.useRealTimers() })
function post(revision: number): Post {
  return { _id: revision.toString(16).padStart(24, '0'), authorUid: 'member', clientMutationId: `12345678-1234-4234-8234-${String(revision).padStart(12, '0')}`, caption: `Post ${revision}`, altText: 'A marker', mediaUrl: 'https://cdn.example.test/post.png', contentType: 'image/png', size: 70, revision, createdAt: '2026-12-21T00:00:00.000Z', updatedAt: '2026-12-21T00:00:00.000Z' }
}
const hint = (revision: number) => ({ type: 'post.created', post: { _id: post(revision)._id, revision, clientMutationId: post(revision).clientMutationId } })
function setup(api: FeedApi, extra: Partial<Parameters<typeof startFeedSync>[0]> = {}) {
  const states: SyncSnapshot[] = []
  let events: Pick<RealtimeOptions, 'signal' | 'onNotification' | 'onState'> | undefined
  const dispose = vi.fn()
  const engine = startFeedSync({ api, onChange: (state) => states.push(state), connect: async (callbacks) => { events = callbacks; return { dispose } }, ...extra })
  cleanups.push(engine.dispose)
  return { engine, states, dispose, events: () => { if (!events) throw new Error('No subscription'); return events }, latest: () => states.at(-1) }
}

test('initial notification race, coalesced hints and delta paging preserve canonical ordering without refetch', async () => {
  let resolve!: (response: FeedResponse) => void
  const list = vi.fn<FeedApi['list']>(() => new Promise((done) => { resolve = done }))
  const delta = vi.fn<NonNullable<FeedApi['delta']>>()
    .mockResolvedValueOnce({ items: [post(2)], hasMore: true, syncCursor: '2' })
    .mockResolvedValue({ items: [post(3)], hasMore: false, syncCursor: '3' })
  const run = setup({ list, delta })
  run.events().onNotification(hint(3)); run.events().onNotification(hint(2))
  resolve({ items: [post(1)], syncCursor: '1', nextCursor: null })
  await vi.waitFor(() => expect(run.latest()?.items).toHaveLength(3))
  expect(run.latest()?.items.map((item) => item.revision)).toEqual([3, 2, 1])
  expect(delta.mock.calls.map(([after]) => after)).toEqual(['1', '2'])
  expect(list).toHaveBeenCalledOnce()
})

test('reconnect and polling recover missed delivery; malformed hints cannot supply posts or cursor', async () => {
  vi.useFakeTimers()
  let revision = 1
  const delta = vi.fn<NonNullable<FeedApi['delta']>>(async (after) => ({ items: Number(after) < revision ? [post(revision)] : [], hasMore: false, syncCursor: String(revision) }))
  const run = setup({ list: async () => ({ items: [post(1)], syncCursor: '1', nextCursor: null }), delta }, { pollMs: 1000 })
  await vi.advanceTimersByTimeAsync(0)
  run.events().onNotification({ type: 'post.created', post: { revision: 999 } })
  await vi.advanceTimersByTimeAsync(0)
  expect(delta).toHaveBeenCalledTimes(1)
  run.events().onState('disconnected'); revision = 2; run.events().onState('connected')
  await vi.advanceTimersByTimeAsync(0)
  expect(run.latest()?.items).toHaveLength(2)
  revision = 3
  await vi.advanceTimersByTimeAsync(1000)
  expect(run.latest()?.items).toHaveLength(3)
})

test('notifications during an in-flight delta are drained; older pagination cannot regress watermark', async () => {
  let resolve!: (value: { items: Post[]; hasMore: boolean; syncCursor: string }) => void
  const list = vi.fn<FeedApi['list']>().mockResolvedValueOnce({ items: [post(2)], syncCursor: '2', nextCursor: 'older' }).mockResolvedValue({ items: [post(1)], syncCursor: '2', nextCursor: null })
  const delta = vi.fn<NonNullable<FeedApi['delta']>>().mockImplementationOnce(() => new Promise((done) => { resolve = done })).mockResolvedValue({ items: [], hasMore: false, syncCursor: '3' })
  const run = setup({ list, delta })
  await vi.waitFor(() => expect(delta).toHaveBeenCalledOnce())
  run.events().onNotification(hint(3)); run.engine.loadMore()
  resolve({ items: [post(3)], hasMore: false, syncCursor: '3' })
  await vi.waitFor(() => expect(run.latest()?.items).toHaveLength(3))
  run.events().onState('connected')
  await vi.waitFor(() => expect(delta).toHaveBeenCalledTimes(3))
  expect(delta.mock.calls.map(([after]) => after)).toEqual(['2', '3', '3'])
  expect(run.latest()?.items.map((item) => item.revision)).toEqual([3, 2, 1])
})

test('invalid cursor resets once, clears old snapshot, and repeated invalidation stays bounded', async () => {
  const onReset = vi.fn()
  const list = vi.fn<FeedApi['list']>().mockResolvedValueOnce({ items: [post(9)], syncCursor: '9', nextCursor: null }).mockResolvedValue({ items: [post(1)], syncCursor: '1', nextCursor: null })
  const delta = vi.fn<NonNullable<FeedApi['delta']>>().mockRejectedValue(new InvalidCursorError())
  const run = setup({ list, delta }, { onReset })
  await vi.waitFor(() => expect(onReset).toHaveBeenCalledOnce())
  expect(run.latest()?.items).toEqual([post(1)])
  run.events().onState('connected')
  await vi.waitFor(() => expect(delta).toHaveBeenCalledTimes(2))
  expect(list).toHaveBeenCalledTimes(2)
  expect(run.latest()?.error).toContain('automatic retries')
})

test('malformed/stale delta batches never advance the applied watermark', async () => {
  const delta = vi.fn<NonNullable<FeedApi['delta']>>().mockResolvedValueOnce({ items: [post(1)], syncCursor: '2', hasMore: false }).mockResolvedValue({ items: [post(2)], syncCursor: '2', hasMore: false })
  const run = setup({ list: async () => ({ items: [post(1)], syncCursor: '1', nextCursor: null }), delta })
  await vi.waitFor(() => expect(run.latest()?.error).toContain('could not'))
  run.events().onState('connected')
  await vi.waitFor(() => expect(run.latest()?.items).toHaveLength(2))
  expect(delta.mock.calls.map(([after]) => after)).toEqual(['1', '1'])
})

test('disposal aborts reads, stops timers and disposes a late acquired subscription without state updates', async () => {
  vi.useFakeTimers()
  let acquire!: (lease: { dispose(): void }) => void
  let finish!: (response: FeedResponse) => void
  const list = vi.fn<FeedApi['list']>(() => new Promise((done) => { finish = done }))
  const run = setup({ list }, { connect: () => new Promise((done) => { acquire = done }), pollMs: 100 })
  run.engine.dispose()
  const count = run.states.length
  const dispose = vi.fn(); acquire({ dispose })
  finish({ items: [post(1)], syncCursor: '1', nextCursor: null })
  await vi.advanceTimersByTimeAsync(1000)
  expect(list.mock.calls[0]?.[1].aborted).toBe(true)
  expect(dispose).toHaveBeenCalledOnce()
  expect(run.states).toHaveLength(count)
})

test('delta API validates input, exact request boundaries, server payload and cursor reset codes', async () => {
  const fetcher = vi.fn<typeof fetch>().mockResolvedValueOnce(new Response(JSON.stringify({ items: [post(2)], syncCursor: '2', hasMore: false })))
    .mockResolvedValueOnce(new Response(JSON.stringify({ error: { code: 'INVALID_CURSOR' } }), { status: 400 }))
    .mockResolvedValueOnce(new Response('{}'))
  const api = createFeedApi('', fetcher)
  const signal = new AbortController().signal
  await expect(api.delta?.('invalid', signal)).rejects.toThrow()
  expect(fetcher).not.toHaveBeenCalled()
  expect((await api.delta?.('1', signal))?.items).toEqual([post(2)])
  expect(fetcher).toHaveBeenCalledWith('/api/v2/posts/delta?after=1&limit=50', expect.objectContaining({ signal, credentials: 'omit', redirect: 'error', cache: 'no-store' }))
  await expect(api.delta?.('9', signal)).rejects.toBeInstanceOf(InvalidCursorError)
  await expect(api.delta?.('2', signal)).rejects.toThrow()
})

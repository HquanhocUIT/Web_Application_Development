import { afterEach, expect, test, vi } from 'vitest'
import { startFootballFeed, type FeedState } from './feed'
import { FeedError, type FootballProvider } from './ports'
import { match, snapshot } from '../domain/test-helpers'

afterEach(() => vi.useRealTimers())
function setup(load = vi.fn<FootballProvider['load']>().mockResolvedValue(snapshot())) {
  vi.useFakeTimers()
  vi.setSystemTime(new Date('2026-12-25T12:00:00Z'))
  const states: FeedState[] = []
  const feed = startFootballFeed({ load }, (value) => states.push(value), { random: () => 0 })
  return { load, states, feed, latest: () => states.at(-1) }
}
test('loads once, polls, manual refresh is single-flight and disposal aborts timers', async () => {
  const { load, feed, latest } = setup()
  await vi.advanceTimersByTimeAsync(0)
  expect(latest()?.status).toBe('ready')
  await vi.advanceTimersByTimeAsync(30_000)
  expect(load).toHaveBeenCalledTimes(2)
  await Promise.all([feed.refresh(), feed.refresh()])
  expect(load).toHaveBeenCalledTimes(3)
  feed.dispose()
  await vi.advanceTimersByTimeAsync(600_000)
  expect(load).toHaveBeenCalledTimes(3)
})
test('retains prior snapshot on errors, honors retry window and recovers without duplication', async () => {
  const load = vi.fn<FootballProvider['load']>().mockResolvedValueOnce(snapshot()).mockRejectedValueOnce(new FeedError('busy', 60_000)).mockResolvedValue(snapshot({ version: 2, matches: [match()] }))
  const { feed, latest } = setup(load)
  await vi.advanceTimersByTimeAsync(30_000)
  expect(latest()).toMatchObject({ status: 'ready', error: 'busy', data: { version: 1 } })
  await feed.refresh()
  expect(load).toHaveBeenCalledTimes(2)
  await vi.advanceTimersByTimeAsync(60_000)
  expect(latest()).toMatchObject({ error: '', data: { version: 2 } })
  feed.dispose()
})
test('older/conflicting snapshot cannot overwrite newer state', async () => {
  const load = vi.fn<FootballProvider['load']>().mockResolvedValueOnce(snapshot({ version: 2 })).mockResolvedValueOnce(snapshot({ version: 1 })).mockResolvedValueOnce(snapshot({ version: 2, matches: [match()] }))
  const { feed, latest } = setup(load)
  await vi.advanceTimersByTimeAsync(30_000)
  expect(latest()?.data?.version).toBe(2)
  expect(latest()?.error).toContain('older')
  await vi.advanceTimersByTimeAsync(30_000)
  expect(latest()?.error).toContain('conflicting')
  expect(latest()?.data?.matches).toHaveLength(0)
  feed.dispose()
})
test('pause aborts and ignores late response; resume has only one active owner', async () => {
  let resolve: ((value: ReturnType<typeof snapshot>) => void) | undefined
  const load = vi.fn<FootballProvider['load']>().mockImplementationOnce(() => new Promise((done) => { resolve = done })).mockResolvedValue(snapshot({ version: 2 }))
  const { feed, latest } = setup(load)
  const signal = load.mock.calls[0]?.[0]
  feed.setActive(false)
  expect(signal?.aborted).toBe(true)
  feed.setActive(true)
  await vi.advanceTimersByTimeAsync(0)
  resolve?.(snapshot({ version: 1 }))
  await vi.advanceTimersByTimeAsync(0)
  expect(latest()?.data?.version).toBe(2)
  feed.dispose()
})
test('hung requests time out even when a provider ignores abort, then retry', async () => {
  const { load, feed, latest } = setup(vi.fn<FootballProvider['load']>().mockImplementation(() => new Promise(() => {})))
  await vi.advanceTimersByTimeAsync(10_000)
  expect(latest()).toMatchObject({ status: 'error', refreshing: false })
  expect(latest()?.error).toContain('timed out')
  await vi.advanceTimersByTimeAsync(30_000)
  expect(load).toHaveBeenCalledTimes(2)
  feed.dispose()
})
test('staleness uses source time; next season may reset version with newer source time', async () => {
  const load = vi.fn<FootballProvider['load']>().mockResolvedValueOnce(snapshot({ mode: 'live', version: 50 })).mockResolvedValue(snapshot({ mode: 'live', version: 1, season: '2027-28', asOf: '2026-12-25T12:00:00Z' }))
  const { feed, latest } = setup(load)
  await vi.advanceTimersByTimeAsync(0)
  expect(latest()?.stale).toBe(true)
  await vi.advanceTimersByTimeAsync(30_000)
  expect(latest()?.data?.season).toBe('2027-28')
  expect(latest()?.stale).toBe(false)
  feed.dispose()
})
test('bounded exponential recovery and initial offline state do not busy-loop', async () => {
  const { load, feed, latest } = setup(vi.fn<FootballProvider['load']>().mockRejectedValue(new Error('private upstream text')))
  await vi.advanceTimersByTimeAsync(0)
  expect(latest()?.error).not.toContain('private')
  await vi.advanceTimersByTimeAsync(30_000 + 60_000 + 120_000 + 240_000)
  expect(load).toHaveBeenCalledTimes(5)
  expect((latest()?.retryAt ?? 0) - Date.now()).toBe(300_000)
  feed.dispose()
  const idle = vi.fn<FootballProvider['load']>()
  const paused = startFootballFeed({ load: idle }, () => {}, { active: false })
  expect(idle).not.toHaveBeenCalled()
  paused.dispose()
})

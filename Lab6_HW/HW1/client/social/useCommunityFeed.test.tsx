import { StrictMode } from 'react'
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, expect, test, vi } from 'vitest'
import { AuthProvider, useAuth } from '../auth/AuthProvider.js'
import type { AuthAdapter, AuthUser } from '../auth/adapter.js'
import { RealtimeContext, useCommunityFeed } from './useCommunityFeed.js'
import type { ConnectRealtime, RealtimeLease } from './sync.js'

afterEach(cleanup)
test('StrictMode, source switch and logout abort session reads and release each lease exactly once', async () => {
  let notify: (user: AuthUser | null) => void = () => {}
  const user: AuthUser = { uid: 'member', displayName: 'Member', getIdToken: async () => 'test-token' }
  const adapter: AuthAdapter = { subscribe(next) { notify = next; next(user); return vi.fn() }, signIn: async () => {}, signOut: async () => { notify(null) } }
  const loadAdapter = async () => adapter
  const acquired: Array<{ signal: AbortSignal; dispose(): void; resolve(lease: RealtimeLease): void }> = []
  const connect: ConnectRealtime = ({ signal }) => new Promise((resolve) => { acquired.push({ signal, dispose: vi.fn(), resolve }) })
  const api = { list: vi.fn(async () => ({ items: [], syncCursor: '0', nextCursor: null })), delta: vi.fn(async () => ({ items: [], syncCursor: '0', hasMore: false })) }
  function Harness({ enabled }: { enabled: boolean }) {
    const state = useCommunityFeed(api, enabled)
    const auth = useAuth()
    return <><p>{state.status}</p><button onClick={() => { void auth.signOut() }}>Leave session</button></>
  }
  const view = (enabled: boolean) => <StrictMode><AuthProvider loadAdapter={loadAdapter}><RealtimeContext.Provider value={connect}><Harness enabled={enabled} /></RealtimeContext.Provider></AuthProvider></StrictMode>
  const result = render(view(true))
  await waitFor(() => expect(acquired).toHaveLength(1))
  result.rerender(view(false))
  expect(acquired[0]?.signal.aborted).toBe(true)
  await act(async () => { const first = acquired[0]; if (first) first.resolve({ dispose: first.dispose }) })
  expect(acquired[0]?.dispose).toHaveBeenCalledOnce()
  result.rerender(view(true))
  await waitFor(() => expect(acquired).toHaveLength(2))
  await act(async () => { const second = acquired[1]; if (second) second.resolve({ dispose: second.dispose }) })
  fireEvent.click(screen.getByRole('button', { name: 'Leave session' }))
  await waitFor(() => expect(acquired[1]?.signal.aborted).toBe(true))
  expect(acquired[1]?.dispose).toHaveBeenCalledOnce()
  result.unmount()
  expect(acquired).toHaveLength(2)
})

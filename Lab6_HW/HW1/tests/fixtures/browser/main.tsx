import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from '../../../client/App.js'
import { AuthProvider } from '../../../client/auth/AuthProvider.js'
import type { AuthAdapter, AuthUser } from '../../../client/auth/adapter.js'
import { z } from 'zod'
import { RealtimeContext } from '../../../client/social/useCommunityFeed.js'
import { createPusherConnector } from '../../../client/social/pusher.js'
import type { ConnectRealtime } from '../../../client/social/sync.js'
import '../../../client/styles.css'

// This adapter exists only in the isolated test entry. Production never imports it.
const listeners = new Set<(user: AuthUser | null) => void>()
let current: AuthUser | null = null
const adapter: AuthAdapter = {
  subscribe(next) { listeners.add(next); next(current); return () => { listeners.delete(next) } },
  async signIn(email, password) {
    if (email !== 'user@example.test' || password !== 'test-only-password') throw new Error('Invalid fixture credentials')
    current = { uid: 'fixture-member', displayName: 'Fixture member', getIdToken: async (force) => force ? 'test-only-refreshed-token' : 'test-only-user-token' }
    for (const next of listeners) next(current)
  },
  async signOut() { current = null; for (const next of listeners) next(null) },
}
const loadAdapter = async () => adapter
const connectLocal = createPusherConnector({ key: 'fixturekey', cluster: 'mt1', loadClient: async () => {
  const { default: Pusher } = await import('pusher-js')
  return (key, options) => new Pusher(key, { ...options, wsHost: '127.0.0.1', wssPort: 4174, forceTLS: true, enabledTransports: ['ws'], enableStats: false })
} })
const connect: ConnectRealtime = async (options) => {
  const result = z.object({ enabled: z.boolean() }).parse(await (await fetch('/__fixture/realtime', { signal: options.signal })).json())
  return result.enabled ? connectLocal(options) : null
}
const root = document.getElementById('root')
if (!root) throw new Error('Missing fixture root')
createRoot(root).render(<StrictMode><AuthProvider loadAdapter={loadAdapter}><RealtimeContext.Provider value={connect}><App /></RealtimeContext.Provider></AuthProvider></StrictMode>)

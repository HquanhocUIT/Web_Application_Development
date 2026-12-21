import { createContext, useContext, useEffect, useState } from 'react'
import type { Post } from '../../shared/contracts.js'
import { useAuth } from '../auth/AuthProvider.js'
import type { FeedApi } from './feed-api.js'
import { connectPusher } from './pusher.js'
import { emptyFeed, startFeedSync, type ConnectRealtime } from './sync.js'

export const RealtimeContext = createContext<ConnectRealtime>(connectPusher)
export function useCommunityFeed(api: FeedApi | null, enabled: boolean, onPosts?: (posts: readonly Post[]) => void, onReset?: () => void) {
  const [state, setState] = useState(emptyFeed)
  const [refreshKey, refresh] = useState(0)
  const [session, setSession] = useState<ReturnType<typeof startFeedSync> | null>(null)
  const { user, getToken } = useAuth()
  const uid = user?.uid
  const connect = useContext(RealtimeContext)
  useEffect(() => {
    if (!enabled) { setState(emptyFeed); setSession(null); return }
    if (!api) { setState({ ...emptyFeed, status: 'error', error: 'The community feed is not configured for this environment.' }); return }
    const next = startFeedSync({ api, onChange: (snapshot) => setState((previous) => snapshot.status === 'loading'
      ? { ...snapshot, items: previous.items, cursor: previous.cursor } : snapshot), onReset,
      connect: uid && api.delta ? (callbacks) => connect({ ...callbacks, uid, getToken }) : undefined,
    })
    setSession(next)
    return next.dispose
  }, [api, enabled, refreshKey, uid, getToken, connect, onReset])
  useEffect(() => { if (enabled && state.items.length) onPosts?.(state.items) }, [enabled, state.items, onPosts])
  return { ...state, refresh: () => refresh((value) => value + 1), loadMore: () => session?.loadMore() }
}

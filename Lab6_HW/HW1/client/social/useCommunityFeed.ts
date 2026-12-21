import { useCallback, useEffect, useRef, useState } from 'react'
import type { Post } from '../../shared/contracts.js'
import { mergeFeedPosts, type FeedApi } from './feed-api.js'

interface FeedState { items: Post[]; cursor: string | null; status: 'idle' | 'loading' | 'ready' | 'more' | 'error'; error: string }
const initial: FeedState = { items: [], cursor: null, status: 'idle', error: '' }
export function useCommunityFeed(api: FeedApi | null, enabled: boolean, onPosts?: (posts: readonly Post[]) => void) {
  const [state, setState] = useState(initial)
  const [refreshKey, refresh] = useState(0)
  const generation = useRef(0)
  const pending = useRef<AbortController | null>(null)
  const busy = useRef(false)
  useEffect(() => {
    const current = ++generation.current
    const controller = new AbortController()
    pending.current?.abort(); pending.current = controller
    busy.current = enabled
    if (enabled) {
      setState((previous) => ({ ...previous, status: 'loading', error: '' }))
      if (!api) { setState({ ...initial, status: 'error', error: 'The community feed is not configured for this environment.' }); busy.current = false }
      else void api.list(null, controller.signal).then((response) => {
        if (controller.signal.aborted || generation.current !== current) return
        setState({ items: mergeFeedPosts(response.items), cursor: response.nextCursor, status: 'ready', error: '' })
      }).catch(() => {
        if (!controller.signal.aborted && generation.current === current) setState((previous) => ({ ...previous, status: 'error', error: 'The community feed could not be loaded. Try again.' }))
      }).finally(() => { if (generation.current === current) busy.current = false })
    }
    return () => { controller.abort(); pending.current?.abort(); if (generation.current === current) { generation.current++; busy.current = false } }
  }, [api, enabled, refreshKey])
  useEffect(() => { if (enabled && state.items.length) onPosts?.(state.items) }, [enabled, state.items, onPosts])
  const loadMore = useCallback(async () => {
    if (!api || !enabled || busy.current || !state.cursor) return
    busy.current = true
    const current = generation.current
    const controller = new AbortController()
    pending.current = controller
    setState((previous) => ({ ...previous, status: 'more', error: '' }))
    try {
      const response = await api.list(state.cursor, controller.signal)
      if (!controller.signal.aborted && generation.current === current) setState((previous) => ({ items: mergeFeedPosts(previous.items, response.items), cursor: response.nextCursor, status: 'ready', error: '' }))
    } catch {
      if (!controller.signal.aborted && generation.current === current) setState((previous) => ({ ...previous, status: 'error', error: 'More posts could not be loaded. Refresh the feed to try again.' }))
    } finally { if (generation.current === current) busy.current = false }
  }, [api, enabled, state.cursor])
  return { ...state, refresh: () => refresh((value) => value + 1), loadMore }
}

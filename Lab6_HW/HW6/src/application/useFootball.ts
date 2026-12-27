import { useEffect, useRef, useState } from 'react'
import type { FootballProvider } from './ports'
import { initialFeed, startFootballFeed } from './feed'

export function useFootball(provider: FootballProvider, refreshMs: number) {
  const [state, setState] = useState(initialFeed)
  const controller = useRef<ReturnType<typeof startFootballFeed> | null>(null)
  useEffect(() => {
    const isActive = () => !document.hidden && navigator.onLine
    const feed = startFootballFeed(provider, setState, { refreshMs, active: isActive() })
    controller.current = feed
    const update = () => feed.setActive(isActive())
    document.addEventListener('visibilitychange', update)
    window.addEventListener('online', update)
    window.addEventListener('offline', update)
    return () => {
      feed.dispose()
      document.removeEventListener('visibilitychange', update)
      window.removeEventListener('online', update)
      window.removeEventListener('offline', update)
      controller.current = null
    }
  }, [provider, refreshMs])
  return { ...state, refresh: () => { void controller.current?.refresh() } }
}

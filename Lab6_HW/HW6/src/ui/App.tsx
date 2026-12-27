import type { AppConfig } from '../application/config'
import type { FootballProvider } from '../application/ports'
import { useFootball } from '../application/useFootball'
import { Dashboard } from './Dashboard'
import { eligibleStories } from '../domain/stories'
import { Stories } from './Stories'

export function App({ provider, config }: { provider: FootballProvider; config: AppConfig }) {
  const feed = useFootball(provider, config.refreshMs)
  return <Dashboard state={feed} onRefresh={feed.refresh} refreshMs={config.refreshMs} mode={config.mode}>
    {feed.data && <Stories stories={eligibleStories(feed.data)} demo={config.mode === 'demo'} />}
  </Dashboard>
}

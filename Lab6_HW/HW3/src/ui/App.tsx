import type { AppConfig } from '../application/config'
import type { FootballProvider } from '../application/ports'
import { useFootball } from '../application/useFootball'
import { Dashboard } from './Dashboard'

export function App({ provider, config }: { provider: FootballProvider; config: AppConfig }) {
  const feed = useFootball(provider, config.refreshMs)
  return <Dashboard state={feed} onRefresh={feed.refresh} refreshMs={config.refreshMs} mode={config.mode} />
}

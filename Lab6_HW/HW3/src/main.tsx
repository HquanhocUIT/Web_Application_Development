import './validation'
import './observability/instrument'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { readConfig } from './application/config'
import { createFootballProvider } from './adapters/football'
import { App } from './ui/App'
import { MonitoringBoundary } from './observability/MonitoringBoundary'
import './ui/styles.css'

const root = document.getElementById('root')
if (!root) throw new Error('Missing application root')
let application
try {
  const config = readConfig(import.meta.env)
  const provider = createFootballProvider(config.mode)
  application = <App config={config} provider={provider} />
} catch {
  application = <main className="configuration-error"><h1>Matchday configuration needs attention</h1><p>Check VITE_DATA_MODE and VITE_REFRESH_MS against .env.example, then rebuild. No live results or demo fallback have been assumed.</p></main>
}
createRoot(root).render(<StrictMode><MonitoringBoundary>{application}</MonitoringBoundary></StrictMode>)

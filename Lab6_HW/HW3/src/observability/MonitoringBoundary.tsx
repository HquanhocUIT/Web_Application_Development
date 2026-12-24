import { ErrorBoundary } from '@sentry/react'
import type { ReactNode } from 'react'

export function MonitoringBoundary({ children }: { children: ReactNode }) {
  return <ErrorBoundary fallback={({ resetError }) => <main className="configuration-error"><h1>Matchday needs a restart</h1><p>Your football data has not been changed.</p><button type="button" className="button-outline" onClick={resetError}>Try again</button></main>}>{children}</ErrorBoundary>
}

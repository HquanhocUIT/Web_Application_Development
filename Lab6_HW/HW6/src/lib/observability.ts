import * as Sentry from '@sentry/react'
import { readMonitoringConfig, type MonitoringConfig } from '../observability/config'
import { scrubEvent, scrubSpan } from '../observability/privacy'

export { readMonitoringConfig } from '../observability/config'

/** Anchored origins avoid substring matches such as evil-localhost.example. */
export function propagationTargets(config: MonitoringConfig): RegExp[] {
  return [
    /^https?:\/\/localhost(?::[0-9]{1,5})?(?:\/|$)/,
    /^https?:\/\/127\.0\.0\.1(?::[0-9]{1,5})?(?:\/|$)/,
    /^\/(?:api\/football|demo\/football\.json)$/,
    ...(config.traceApiOrigin ? [/^https:\/\/api\.s3t-lab6\.uit\.edu\.vn(?::443)?(?:\/|$)/] : []),
  ]
}

export function monitoringOptions(config: MonitoringConfig): Sentry.BrowserOptions {
  return {
    ...(config.dsn ? { dsn: config.dsn } : {}),
    ...(config.tunnel ? { tunnel: config.tunnel } : {}),
    environment: config.environment, release: config.release,
    dataCollection: { userInfo: false, cookies: false, httpHeaders: false, httpBodies: [], urlQueryParams: false, stackFrameVariables: false, frameContextLines: 0 },
    sendClientReports: false, maxBreadcrumbs: 0, defaultIntegrations: false,
    integrations: [Sentry.eventFiltersIntegration(), Sentry.globalHandlersIntegration(), Sentry.browserApiErrorsIntegration(), Sentry.dedupeIntegration(),
      Sentry.browserTracingIntegration({ webVitals: { softNavigations: false },
        shouldCreateSpanForRequest: (raw) => {
          try {
            const url = new URL(raw, window.location.origin)
            if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password) return false
            return url.origin === window.location.origin && ['/api/football', '/demo/football.json'].includes(url.pathname)
              || url.hostname === 'localhost' || Boolean(config.traceApiOrigin && url.origin === config.traceApiOrigin)
          } catch { return false }
        }, beforeStartSpan: (span) => ({ ...span, name: 'matchday' }),
      })],
    tracePropagationTargets: propagationTargets(config),
    // Exact homework contract: configuration cannot lower or widen this sampling rate.
    tracesSampleRate: 1.0,
    beforeBreadcrumb: () => null,
    beforeSend: (event) => scrubEvent(event),
    beforeSendSpan: scrubSpan,
    beforeSendMetric: (metric) => ({ ...metric, attributes: { application: 'hw6' } }),
  }
}

let initialized = false
export function initializeObservability(env: Record<string, unknown> = import.meta.env,
  start: (options: Sentry.BrowserOptions) => unknown = (options) => Sentry.init(options)): boolean {
  if (initialized) return true
  try {
    const config = readMonitoringConfig(env)
    if (!config.dsn || typeof window === 'undefined') return false
    start(monitoringOptions(config))
    initialized = true
    return true
  } catch { return false } // Monitoring cannot prevent the football application rendering.
}

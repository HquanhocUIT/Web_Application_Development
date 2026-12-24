import * as Sentry from '@sentry/react'
import { z } from 'zod'

const optionalText = (schema: z.ZodType<string>) => z.preprocess((v) => v === '' ? undefined : v, schema.optional())
const monitoringSchema = z.object({
  dsn: optionalText(z.url().refine((raw) => {
    const url = new URL(raw)
    return url.protocol === 'https:' && !!url.username && !url.password && /^\/\d+$/.test(url.pathname) && !url.search && !url.hash
  }, 'Use a public HTTPS project DSN without a private token.')),
  tunnel: optionalText(z.literal('/monitoring/envelope')),
  environment: z.enum(['development', 'production', 'verification', 'test']).default('production'),
  release: z.string().regex(/^[a-zA-Z0-9_./-]{1,100}$/).default('local-unreleased'),
  sampleRate: z.coerce.number().min(0).max(1).default(0.1),
})
export type MonitoringConfig = z.infer<typeof monitoringSchema>
export function readMonitoringConfig(env: Record<string, unknown>): MonitoringConfig {
  return monitoringSchema.parse({ dsn: env.VITE_SENTRY_DSN, tunnel: env.VITE_SENTRY_TUNNEL,
    environment: env.VITE_SENTRY_ENVIRONMENT, release: env.VITE_RELEASE, sampleRate: env.VITE_SENTRY_TRACES_SAMPLE_RATE })
}

export function scrubEvent<T extends Sentry.Event>(event: T): T {
  delete event.user
  delete event.request
  delete event.extra
  delete event.breadcrumbs
  delete event.logentry
  delete event.server_name
  event.message = 'Application error'
  event.transaction = 'matchday'
  event.tags = { application: 'hw3' }
  const trace = event.contexts?.trace
  event.contexts = trace?.trace_id && trace.span_id ? { trace: { trace_id: trace.trace_id, span_id: trace.span_id, op: 'application' } } : {}
  for (const exception of event.exception?.values ?? []) {
    exception.value = 'Application error (message redacted)'
    exception.type = ['Error', 'TypeError', 'RangeError', 'SyntaxError', 'ReferenceError'].includes(exception.type ?? '') ? (exception.type ?? 'Error') : 'Error'
    for (const frame of exception.stacktrace?.frames ?? []) {
      if (frame.filename) {
        try { const url = new URL(frame.filename, 'https://local.invalid'); frame.filename = /^\/assets\/[a-zA-Z0-9_.-]+\.js$/.test(url.pathname) ? url.pathname : '/[application]' }
        catch { frame.filename = '/[application]' }
      }
      delete frame.vars
      delete frame.pre_context
      delete frame.post_context
      delete frame.context_line
    }
  }
  return event
}

/** Streaming SDK v11 spans use attributes (not the legacy transaction data field). */
export type StreamedSpan = Parameters<NonNullable<Sentry.BrowserOptions['beforeSendSpan']>>[0]
export function scrubSpan(span: StreamedSpan): StreamedSpan {
  const safe: Record<string, unknown> = {}
  for (const [key, value] of Object.entries(span.attributes)) {
    if (/^browser\.web_vital\.(lcp|inp|cls)\.[a-z_]+$/.test(key)) {
      if (typeof value === 'number' && Number.isFinite(value)) safe[key] = value
      else if (value && typeof value === 'object' && 'value' in value && typeof value.value === 'number') safe[key] = value
    }
    if (['sentry.op', 'sentry.origin', 'sentry.kind'].includes(key) && typeof value === 'string' && /^[a-zA-Z0-9_.-]{1,100}$/.test(value)) safe[key] = value
    if (key === 'http.response.status_code' && typeof value === 'number') safe[key] = value
  }
  span.name = 'matchday'
  span.attributes = { ...safe, 'sentry.segment.name': 'matchday' }
  delete span.links
  return span
}

export function monitoringOptions(config: MonitoringConfig): Sentry.BrowserOptions {
  return {
    ...(config.dsn ? { dsn: config.dsn } : {}),
    ...(config.tunnel ? { tunnel: config.tunnel } : {}),
    environment: config.environment, release: config.release,
    dataCollection: { userInfo: false, cookies: false, httpHeaders: false, httpBodies: [], urlQueryParams: false, stackFrameVariables: false, frameContextLines: 0 },
    sendClientReports: false, maxBreadcrumbs: 0,
    defaultIntegrations: false,
    integrations: [Sentry.eventFiltersIntegration(), Sentry.globalHandlersIntegration(), Sentry.browserApiErrorsIntegration(), Sentry.dedupeIntegration(),
      Sentry.browserTracingIntegration({ webVitals: { softNavigations: false },
        shouldCreateSpanForRequest: (raw) => {
          try { const url = new URL(raw, window.location.origin); return url.origin === window.location.origin && ['/api/football', '/demo/football.json'].includes(url.pathname) }
          catch { return false }
        }, beforeStartSpan: (span) => ({ ...span, name: 'matchday' }),
      })],
    tracePropagationTargets: [/^\/api\/football$/],
    tracesSampleRate: config.sampleRate,
    beforeBreadcrumb: () => null,
    beforeSend: (event) => scrubEvent(event),
    beforeSendSpan: scrubSpan,
    beforeSendMetric: (metric) => ({ ...metric, attributes: { application: 'hw3' } }),
  }
}

let initialized = false
export function initializeMonitoring(env: Record<string, unknown>, start: (options: Sentry.BrowserOptions) => unknown = Sentry.init): boolean {
  if (initialized) return true
  try {
    const config = readMonitoringConfig(env)
    if (!config.dsn) return false
    start(monitoringOptions(config))
    initialized = true
    return true
  } catch { return false } // Invalid/unavailable monitoring cannot prevent football rendering.
}

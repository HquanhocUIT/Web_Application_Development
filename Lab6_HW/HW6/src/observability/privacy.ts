import * as Sentry from '@sentry/react'

export function scrubEvent<T extends Sentry.Event>(event: T): T {
  delete event.user
  delete event.request
  delete event.extra
  delete event.breadcrumbs
  delete event.logentry
  delete event.server_name
  event.message = 'Application error'
  event.transaction = 'matchday'
  event.tags = { application: 'hw6' }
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

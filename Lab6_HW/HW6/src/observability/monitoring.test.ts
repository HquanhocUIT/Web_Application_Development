import { expect, test, vi } from 'vitest'
import { initializeMonitoring, monitoringOptions, readMonitoringConfig, scrubEvent, scrubSpan } from './monitoring'
import type { Event } from '@sentry/react'
import type { StreamedSpan } from './monitoring'

test('public DSN, sample rate, release and fixed tunnel are validated', () => {
  expect(readMonitoringConfig({}).sampleRate).toBe(1)
  expect(readMonitoringConfig({ VITE_SENTRY_DSN: '' }).dsn).toBeUndefined()
  for (const env of [{ VITE_SENTRY_DSN: 'http://public@ingest.invalid/1' }, { VITE_SENTRY_DSN: 'https://public:private@ingest.invalid/1' },
    { VITE_SENTRY_TRACES_SAMPLE_RATE: '2' }, { VITE_SENTRY_TUNNEL: '//evil.invalid' }, { VITE_RELEASE: 'release?token=private' }]) expect(() => readMonitoringConfig(env)).toThrow()
})
test('native tracing/global errors are configured with all Web Vitals and narrow propagation', () => {
  const options = monitoringOptions(readMonitoringConfig({ VITE_SENTRY_DSN: 'https://public@ingest.invalid/1' }))
  const names = Array.isArray(options.integrations) ? options.integrations.map((i) => i.name) : []
  expect(names).toContain('BrowserTracing')
  expect(names).toContain('GlobalHandlers')
  expect(options.dataCollection?.userInfo).toBe(false)
  expect(options.tracesSampleRate).toBe(1)
  expect(options.tracePropagationTargets?.some((target) => target instanceof RegExp && target.test('http://localhost:4196/api/football'))).toBe(true)
  expect(options.beforeBreadcrumb?.({}, {})).toBeNull()
})
test('errors drop credentials, raw messages, user/request/DOM breadcrumbs and source context', () => {
  const event: Event = { message: 'Bearer sensitive', user: { email: 'private@example.test' }, request: { url: '/?token=private', headers: { Authorization: 'secret' } },
    extra: { body: 'private' }, breadcrumbs: [{ message: 'private' }], contexts: { data: { private: 'secret' } },
    exception: { values: [{ type: 'Error', value: 'secret', stacktrace: { frames: [{ filename: 'https://app.test/assets/app.js?token=secret', vars: { key: 'secret' }, context_line: 'private source' }] } }] } }
  const safe = scrubEvent(event)
  expect(JSON.stringify(safe)).not.toMatch(/secret|private|Bearer/)
  expect(safe.exception?.values?.[0]?.stacktrace?.frames?.[0]?.filename).toBe('/assets/app.js')
})
test('streamed span redaction preserves actual native vital values and drops URLs/DOM/user identifiers', () => {
  const span: StreamedSpan = { name: 'button[data-token=secret]', trace_id: 'a'.repeat(32), span_id: 'b'.repeat(16), start_timestamp: 1, status: 'ok', is_segment: false,
    attributes: { 'browser.web_vital.inp.value': 48, 'sentry.op': 'ui.interaction', 'http.url': 'https://example.test/?secret=1', 'ui.target': 'secret' } }
  expect(scrubSpan(span).attributes['browser.web_vital.inp.value']).toBe(48)
  expect(JSON.stringify(span)).not.toMatch(/secret|example.test/)
})
test('missing/invalid configuration does not throw or initialize SDK', () => {
  expect(initializeMonitoring({})).toBe(false)
  expect(initializeMonitoring({ VITE_SENTRY_DSN: 'invalid' })).toBe(false)
  expect(vi.isMockFunction(initializeMonitoring)).toBe(false)
})
test('SDK failure is contained, can recover, and successful initialization is idempotent', () => {
  const start = vi.fn().mockImplementationOnce(() => { throw new Error('unavailable SDK') }).mockReturnValue({})
  const env = { VITE_SENTRY_DSN: 'https://public@ingest.invalid/1' }
  expect(initializeMonitoring(env, start)).toBe(false)
  expect(initializeMonitoring(env, start)).toBe(true)
  expect(initializeMonitoring(env, start)).toBe(true)
  expect(start).toHaveBeenCalledTimes(2)
})

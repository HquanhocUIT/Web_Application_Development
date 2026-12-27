import { expect, test } from 'vitest'
import { monitoringOptions, propagationTargets, readMonitoringConfig } from './observability'

const matches = (raw: string, api?: string) => propagationTargets(readMonitoringConfig(api ? { VITE_TRACE_API_ORIGIN: api } : {})).some((rule) => rule.test(raw))
test('contract fixes sampling to one and keeps the lab API off unless explicitly configured', () => {
  expect(monitoringOptions(readMonitoringConfig({})).tracesSampleRate).toBe(1)
  for (const value of ['0.1', '0', '2', 'NaN', '']) expect(() => readMonitoringConfig({ VITE_SENTRY_TRACES_SAMPLE_RATE: value })).toThrow()
  expect(readMonitoringConfig({ VITE_SENTRY_TRACES_SAMPLE_RATE: '1' }).sampleRate).toBe(1)
  expect(matches('https://api.s3t-lab6.uit.edu.vn/api/football')).toBe(false)
  expect(matches('https://api.s3t-lab6.uit.edu.vn/api/football', 'https://api.s3t-lab6.uit.edu.vn/')).toBe(true)
})
test('propagation uses exact authorized loopback/API origins rather than unsafe substring matches', () => {
  expect(matches('http://localhost:4196/api/football')).toBe(true)
  expect(matches('http://127.0.0.1:4196/demo/football.json')).toBe(true)
  expect(matches('/api/football')).toBe(true)
  for (const raw of ['https://localhost.attacker.invalid/', 'https://attacker.invalid/localhost', 'https://evil-localhost/', 'https://api.s3t-lab6.uit.edu.vn.attacker.invalid/', 'http://api.s3t-lab6.uit.edu.vn/', 'https://api.s3t-lab6.uit.edu.vn:8443/', 'https://user:private@api.s3t-lab6.uit.edu.vn/']) expect(matches(raw, 'https://api.s3t-lab6.uit.edu.vn')).toBe(false)
  for (const origin of ['https://attacker.invalid', 'http://api.s3t-lab6.uit.edu.vn', 'https://api.s3t-lab6.uit.edu.vn/path', 'https://api.s3t-lab6.uit.edu.vn/?private=1']) expect(() => readMonitoringConfig({ VITE_TRACE_API_ORIGIN: origin })).toThrow()
})

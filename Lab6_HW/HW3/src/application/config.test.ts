import { expect, test } from 'vitest'
import { readConfig } from './config'

test('defaults are demo and bounded polling; input overrides are validated', () => {
  expect(readConfig({})).toEqual({ mode: 'demo', refreshMs: 30_000 })
  expect(readConfig({ VITE_DATA_MODE: 'live', VITE_REFRESH_MS: '10000' }).mode).toBe('live')
  for (const value of ['100', 'Infinity', '', 'oops']) {
    expect(() => readConfig({ VITE_REFRESH_MS: value })).toThrow()
  }
  expect(() => readConfig({ VITE_DATA_MODE: 'pretend-live' })).toThrow()
})

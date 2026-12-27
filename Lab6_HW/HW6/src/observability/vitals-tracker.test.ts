import { expect, test, vi } from 'vitest'
import { createVitalTracker, type VitalRegistrars } from './vitals-tracker'
import type { VitalName } from './vitals'

test('supported callbacks register once, emit actual numeric data, dedupe repeats and preserve zero CLS', () => {
  const callbacks = new Map<VitalName, (raw: unknown) => void>(), report = vi.fn()
  const registrars: VitalRegistrars = {
    LCP: vi.fn((cb, options) => { expect(options.reportAllChanges).toBe(true); callbacks.set('LCP', cb) }),
    INP: vi.fn((cb) => { callbacks.set('INP', cb) }), CLS: vi.fn((cb) => { callbacks.set('CLS', cb) }),
  }
  const track = createVitalTracker(registrars, report, () => true)
  expect(track()).toEqual(['LCP', 'INP', 'CLS']); expect(track()).toHaveLength(3)
  for (const register of Object.values(registrars)) expect(register).toHaveBeenCalledTimes(1)
  callbacks.get('LCP')?.({ name: 'LCP', value: 1234, entries: ['private'] })
  callbacks.get('LCP')?.({ name: 'LCP', value: 1234 })
  callbacks.get('CLS')?.({ name: 'CLS', value: 0 })
  callbacks.get('INP')?.({ name: 'INP', value: 88 })
  callbacks.get('INP')?.({ name: 'CLS', value: 0.2 })
  callbacks.get('INP')?.({ name: 'INP', value: NaN })
  expect(report).toHaveBeenCalledTimes(3)
  expect(report.mock.calls[0]?.[0]).toMatchObject({ name: 'LCP', value: 1234, unit: 'millisecond' })
  expect(report.mock.calls[1]?.[0]).toMatchObject({ name: 'CLS', value: 0, unit: 'none' })
  expect(JSON.stringify(report.mock.calls)).not.toContain('private')
})
test('unsupported metrics and failed registrations stay absent, while sink failures do not break interaction', () => {
  const report = vi.fn(() => { throw new Error('offline sink') }), callback: ((value: unknown) => void)[] = []
  const registrars: VitalRegistrars = { LCP: vi.fn(() => { throw new Error('unsupported') }), INP: vi.fn(), CLS: vi.fn((cb) => { callback.push(cb) }) }
  const track = createVitalTracker(registrars, report, (name) => name !== 'INP')
  expect(track()).toEqual(['CLS']); expect(track()).toEqual(['CLS'])
  expect(registrars.LCP).toHaveBeenCalledTimes(1); expect(registrars.INP).not.toHaveBeenCalled()
  expect(() => callback[0]?.({ name: 'CLS', value: 0 })).not.toThrow()
})

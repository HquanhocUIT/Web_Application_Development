import { expect, test } from 'vitest'
import { readVital } from './vitals'

test.each([['LCP', 2499, true, 'millisecond'], ['LCP', 2500, false, 'millisecond'], ['INP', 199, true, 'millisecond'], ['INP', 200, false, 'millisecond'], ['CLS', 0.099, true, 'none'], ['CLS', 0.1, false, 'none'], ['CLS', 0, true, 'none'], ['INP', 0, true, 'millisecond'], ['LCP', 0, true, 'millisecond']] as const)('strict %s budget and original units: %s', (name, value, meetsTarget, unit) => {
  expect(readVital({ name, value })).toMatchObject({ name, value, meetsTarget, unit })
})
test('missing/invalid/unsupported values remain absent; no FID/TBT or synthetic zero substitutes', () => {
  for (const raw of [undefined, {}, { name: 'FID', value: 10 }, { name: 'TBT', value: 1 }, { name: 'CLS', value: -1 }, { name: 'LCP', value: NaN }, { name: 'INP', value: Infinity }, { name: 'CLS', value: '0' }]) expect(readVital(raw)).toBeUndefined()
  expect(readVital({ name: 'LCP', value: 1234, entries: ['private DOM'], id: 'private' })).toEqual({ name: 'LCP', value: 1234, unit: 'millisecond', maxExclusive: 2500, meetsTarget: true })
})

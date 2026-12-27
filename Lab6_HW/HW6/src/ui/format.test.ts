import { expect, test } from 'vitest'
import { checkedTime, matchDate, signed, sourceDate } from './format'

test.each(['2026-12-24T15:00:09Z', '2024-02-29T23:59:59Z', '2026-01-01T00:01:02+07:00'])('fixed English UTC display preserves previous Intl output: %s', (value) => {
  const d = new Date(value)
  expect(matchDate(value)).toBe(new Intl.DateTimeFormat('en-GB', { day: '2-digit', month: 'short', timeZone: 'UTC' }).format(d))
  expect(sourceDate(value)).toBe(new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', timeZone: 'UTC' }).format(d) + ' UTC')
  expect(checkedTime(d.getTime())).toBe(new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', second: '2-digit', timeZone: 'UTC' }).format(d))
})
test('invalid dates fail and position signs retain their meaning', () => {
  expect(() => matchDate('invalid')).toThrow(RangeError)
  expect(() => checkedTime(NaN)).toThrow(RangeError)
  expect([signed(-1), signed(0), signed(2)]).toEqual(['-1', '0', '+2'])
})

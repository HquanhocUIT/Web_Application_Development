import assert from 'node:assert/strict';
import { test } from 'node:test';
import { getSlaRemainingMs } from './useAppealSlaTimer.js';

test('SLA remaining time is derived from the absolute deadline and current time', () => {
  const deadline = '2026-12-05T12:00:00.000Z';
  const initialNow = Date.parse('2026-12-05T11:00:00.000Z');

  assert.equal(getSlaRemainingMs(deadline, initialNow), 60 * 60 * 1000);
  assert.equal(getSlaRemainingMs(deadline, initialNow + 30_000), 59 * 60 * 1000 + 30_000);
});

test('SLA remaining time clamps expired deadlines to zero and rejects invalid dates', () => {
  assert.equal(getSlaRemainingMs('2026-12-05T11:00:00.000Z', Date.parse('2026-12-05T12:00:00.000Z')), 0);
  assert.equal(getSlaRemainingMs('not-a-date', Date.now()), null);
});

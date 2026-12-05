import assert from 'node:assert/strict';
import test from 'node:test';
import {
  EFFORT_ACTORS,
  effortLogReducer,
  getEffortImbalance,
  SAMPLE_EFFORT_SIGNALS,
  summarizeEffort,
} from './effortReducer.js';

test('derives the illustrative totals from the immutable signal log', () => {
  assert.deepEqual(summarizeEffort(SAMPLE_EFFORT_SIGNALS), { EM: 10, AI_DO: 50 });
  assert.equal(getEffortImbalance(summarizeEffort(SAMPLE_EFFORT_SIGNALS)).ratio, 5);
});

test('appends a valid signal without changing the previous log', () => {
  const next = effortLogReducer(SAMPLE_EFFORT_SIGNALS, {
    type: 'ADD_SIGNAL',
    signal: { id: 'new-em', actor: EFFORT_ACTORS.EM, steps: 1, multiplier: 0.1 },
  });

  assert.notEqual(next, SAMPLE_EFFORT_SIGNALS);
  assert.equal(SAMPLE_EFFORT_SIGNALS.length, 2);
  assert.equal(next.length, 3);
  assert.deepEqual(summarizeEffort(next), { EM: 10.1, AI_DO: 50 });
  assert.equal(Object.isFrozen(next.at(-1)), true);
});

test('ignores invalid or duplicate signals and unknown actions', () => {
  const invalid = { id: 'bad', actor: 'OTHER', steps: -1, multiplier: 0 };
  assert.equal(effortLogReducer(SAMPLE_EFFORT_SIGNALS, { type: 'ADD_SIGNAL', signal: invalid }), SAMPLE_EFFORT_SIGNALS);
  assert.equal(effortLogReducer(SAMPLE_EFFORT_SIGNALS, { type: 'ADD_SIGNAL', signal: SAMPLE_EFFORT_SIGNALS[0] }), SAMPLE_EFFORT_SIGNALS);
  assert.equal(effortLogReducer(SAMPLE_EFFORT_SIGNALS, { type: 'CLEAR' }), SAMPLE_EFFORT_SIGNALS);
});

test('derives zero totals for an empty log and no warning for equal effort', () => {
  assert.deepEqual(summarizeEffort([]), { EM: 0, AI_DO: 0 });
  assert.equal(getEffortImbalance({ EM: 5, AI_DO: 5 }), null);
  assert.equal(getEffortImbalance({ EM: 0, AI_DO: 1 }).ratio, Infinity);
});

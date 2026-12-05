import assert from 'node:assert/strict';
import test from 'node:test';
import { RELATIONSHIP_STATES, relationshipStateReducer } from './relationshipMachine.js';

test('supports each declared relationship transition', () => {
  const transitions = [
    [RELATIONSHIP_STATES.FRIENDS, 'START_DATING', RELATIONSHIP_STATES.DATING_NO_LOVE],
    [RELATIONSHIP_STATES.DATING_NO_LOVE, 'BECOME_OFFICIAL', RELATIONSHIP_STATES.OFFICIAL_LOVE],
    [RELATIONSHIP_STATES.DATING_NO_LOVE, 'RETURN_TO_FRIENDS', RELATIONSHIP_STATES.FRIENDS],
    [RELATIONSHIP_STATES.DATING_NO_LOVE, 'GHOST', RELATIONSHIP_STATES.GHOSTED_EXIT],
    [RELATIONSHIP_STATES.OFFICIAL_LOVE, 'BREAK_UP', RELATIONSHIP_STATES.FRIENDS],
    [RELATIONSHIP_STATES.OFFICIAL_LOVE, 'GHOST', RELATIONSHIP_STATES.GHOSTED_EXIT],
  ];

  for (const [state, event, expected] of transitions) {
    assert.equal(relationshipStateReducer(state, { type: event }), expected);
  }
});

test('leaves invalid transitions unchanged and allows a deliberate reset', () => {
  assert.equal(relationshipStateReducer(RELATIONSHIP_STATES.FRIENDS, { type: 'GHOST' }), RELATIONSHIP_STATES.FRIENDS);
  assert.equal(relationshipStateReducer(RELATIONSHIP_STATES.GHOSTED_EXIT, { type: 'BECOME_OFFICIAL' }), RELATIONSHIP_STATES.GHOSTED_EXIT);
  assert.equal(relationshipStateReducer(RELATIONSHIP_STATES.GHOSTED_EXIT, { type: 'RESET' }), RELATIONSHIP_STATES.FRIENDS);
});

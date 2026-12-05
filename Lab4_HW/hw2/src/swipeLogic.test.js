import assert from 'node:assert/strict';
import test from 'node:test';
import {
  actionForKey,
  actionForSwipe,
  addDecision,
  deriveSummary,
  undoDecision,
} from './swipeLogic.js';

const profiles = [{ id: 'maya' }, { id: 'leo' }, { id: 'amara' }];

test('keyboard contract maps arrows to the expected decisions', () => {
  assert.equal(actionForKey('ArrowLeft'), 'DISLIKE');
  assert.equal(actionForKey('ArrowRight'), 'LIKE');
  assert.equal(actionForKey('ArrowUp'), 'SWIPE_UP');
  assert.equal(actionForKey('ArrowDown'), null);
});

test('pointer swipes require 50px and choose the dominant direction', () => {
  assert.equal(actionForSwipe(-49, 0), null);
  assert.equal(actionForSwipe(-50, 0), 'DISLIKE');
  assert.equal(actionForSwipe(60, 20), 'LIKE');
  assert.equal(actionForSwipe(10, -50), 'SWIPE_UP');
  assert.equal(actionForSwipe(0, 50), null);
});

test('history records each profile once and stops at the end of the deck', () => {
  const first = addDecision([], 'LIKE', profiles);
  const second = addDecision(first, 'DISLIKE', profiles);
  const third = addDecision(second, 'SWIPE_UP', profiles);

  assert.deepEqual(third.map(({ profileId }) => profileId), ['maya', 'leo', 'amara']);
  assert.equal(addDecision(third, 'LIKE', profiles), third);
});

test('undo pops the last decision first and leaves empty history unchanged', () => {
  const history = [
    { profileId: 'maya', action: 'LIKE' },
    { profileId: 'leo', action: 'DISLIKE' },
  ];

  assert.deepEqual(undoDecision(history), [{ profileId: 'maya', action: 'LIKE' }]);
  assert.equal(undoDecision([]).length, 0);
});

test('score and action totals are derived from the current history', () => {
  const summary = deriveSummary([
    { action: 'LIKE' },
    { action: 'DISLIKE' },
    { action: 'SWIPE_UP' },
  ]);

  assert.deepEqual(summary, { score: 0, likes: 1, dislikes: 1, swipeUps: 1 });
  assert.deepEqual(deriveSummary([]), { score: 0, likes: 0, dislikes: 0, swipeUps: 0 });
});

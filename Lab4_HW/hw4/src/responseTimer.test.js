import assert from 'node:assert/strict';
import test from 'node:test';
import { INITIAL_RESPONSE_STATE, RESPONSE_STATUS, responseReducer } from './responseReducer.js';
import { waitUntilDeadline } from './responseTimer.js';

test('marks the matching pending message ignored after its deadline', () => {
  const waiting = responseReducer(INITIAL_RESPONSE_STATE, {
    type: 'SEND', id: 'message-1', sentAt: 100, text: 'Mình gặp nhé?',
  });
  const timedOut = responseReducer(waiting, { type: 'TIMEOUT', id: 'message-1' });

  assert.equal(timedOut.status, RESPONSE_STATUS.IGNORED);
  assert.equal(timedOut.pending, null);
  assert.match(timedOut.message, /Red flag/);
  assert.equal(responseReducer(waiting, { type: 'TIMEOUT', id: 'stale-message' }), waiting);
});

test('cancels pending response work when the scenario is changed', () => {
  const waiting = responseReducer(INITIAL_RESPONSE_STATE, {
    type: 'SEND', id: 'message-2', sentAt: 100, text: 'Chào bạn',
  });
  const cancelled = responseReducer(waiting, { type: 'CANCEL', reason: 'Đổi góc nhìn' });

  assert.equal(cancelled.status, RESPONSE_STATUS.CANCELLED);
  assert.equal(cancelled.pending, null);
  assert.equal(cancelled.message, 'Đổi góc nhìn');
  assert.equal(responseReducer(cancelled, { type: 'TIMEOUT', id: 'message-2' }), cancelled);
});

test('waits until an absolute deadline and rejects when aborted', async () => {
  await waitUntilDeadline(Date.now() + 15, new AbortController().signal);

  const controller = new AbortController();
  const pending = waitUntilDeadline(Date.now() + 5_000, controller.signal);
  controller.abort();
  await assert.rejects(pending, { name: 'AbortError' });
});

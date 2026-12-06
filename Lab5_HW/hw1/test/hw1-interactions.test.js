import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { fetchEvidence } from '../src/lib/fetchEvidence.js';
import { filterEvidence } from '../src/lib/filterEvidence.js';
import { observeVideoVisibility } from '../src/lib/observeVideoVisibility.js';

const evidence = [
  { _id: 'h-q', player: 'Himass', stage: 'Quarterfinal' },
  { _id: 'h-f', player: 'Himass', stage: 'Final' },
  { _id: 't-q', player: 'TanVuu', stage: 'Quarterfinal' },
];

test('filters evidence by player and stage without changing the source list', () => {
  const result = filterEvidence(evidence, 'Himass', 'Quarterfinal');
  assert.deepEqual(result.map(({ _id }) => _id), ['h-q']);
  assert.equal(evidence.length, 3);
});

test('supports either filter independently and the all option', () => {
  assert.deepEqual(filterEvidence(evidence, 'TanVuu', 'all').map(({ _id }) => _id), ['t-q']);
  assert.deepEqual(filterEvidence(evidence, 'all', 'Final').map(({ _id }) => _id), ['h-f']);
  assert.equal(filterEvidence(evidence, 'all', 'all').length, 3);
});

test('plays video when at least half visible and pauses it outside the viewport', () => {
  let callback;
  let disconnected = false;
  const video = { playCalls: 0, pauseCalls: 0, play() { this.playCalls += 1; return Promise.resolve(); }, pause() { this.pauseCalls += 1; } };
  class FakeObserver {
    constructor(onChange, options) { callback = onChange; this.options = options; }
    observe(target) { this.target = target; }
    disconnect() { disconnected = true; }
  }

  const cleanup = observeVideoVisibility(video, { IntersectionObserverImpl: FakeObserver });
  callback([{ target: video, isIntersecting: true, intersectionRatio: 0.6 }]);
  callback([{ target: video, isIntersecting: true, intersectionRatio: 0.2 }]);
  callback([{ target: video, isIntersecting: false, intersectionRatio: 0 }]);
  cleanup();

  assert.equal(video.playCalls, 1);
  assert.equal(video.pauseCalls, 3);
  assert.equal(disconnected, true);
});

test('catches rejected play promises', async () => {
  const error = new Error('autoplay blocked');
  let callback;
  const handled = [];
  const video = { play: () => Promise.reject(error), pause() {} };
  class FakeObserver { constructor(onChange) { callback = onChange; } observe() {} disconnect() {} }

  observeVideoVisibility(video, { IntersectionObserverImpl: FakeObserver, onPlaybackError: (value) => handled.push(value) });
  callback([{ target: video, isIntersecting: true, intersectionRatio: 0.8 }]);
  await Promise.resolve();

  assert.deepEqual(handled, [error]);
});

test('passes an AbortSignal through to the evidence request and propagates cancellation', async () => {
  const controller = new AbortController();
  let receivedSignal;
  const fetchImpl = (_url, { signal }) => new Promise((_resolve, reject) => {
    receivedSignal = signal;
    signal.addEventListener('abort', () => reject(new DOMException('Aborted', 'AbortError')), { once: true });
  });
  const request = fetchEvidence(fetchImpl, '/evidence.json', controller.signal);
  controller.abort();

  await assert.rejects(request, { name: 'AbortError' });
  assert.equal(receivedSignal, controller.signal);
});
test('loads the stable demo evidence records used by the filters', async () => {
  const file = new URL('../public/evidence.json', import.meta.url);
  const records = JSON.parse(await readFile(file, 'utf8'));
  assert.equal(records.length, 6);
  assert.equal(new Set(records.map(({ _id }) => _id)).size, records.length);
  assert.deepEqual(new Set(records.map(({ player }) => player)), new Set(['Himass', 'TanVuu']));
});
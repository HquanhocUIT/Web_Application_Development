import assert from 'node:assert/strict';
import test from 'node:test';
import { app } from '../server/app.js';
import { AppealSignature } from '../server/models/AppealSignature.js';
import { EvidenceReel } from '../server/models/EvidenceReel.js';

test('reel schema contains the required evidence and telemetry fields', () => {
  for (const field of ['player', 'stage', 'endorseCount']) {
    assert.ok(EvidenceReel.schema.path(field), `missing ${field} schema path`);
  }
  assert.ok(EvidenceReel.schema.obj.telemetry);
  assert.ok(EvidenceReel.schema.path('video.url'));
  assert.ok(EvidenceReel.schema.path('video.frameRate'));
  assert.ok(EvidenceReel.schema.path('telemetry.fps'));
  assert.ok(EvidenceReel.schema.path('telemetry.verticalRecoilDeg'));
  assert.ok(EvidenceReel.schema.path('telemetry.syncOffsetMs'));
});

test('appeal signatures declare the required unique compound index', () => {
  assert.ok(AppealSignature.schema.indexes().some(([keys, options]) => (
    keys.reelId === 1 && keys.voterHash === 1 && options.unique === true
  )));
});

test('endorsement route validates the reel id before opening a database transaction', async (context) => {
  const server = app.listen(0);
  context.after(() => new Promise((resolve) => server.close(resolve)));
  const response = await fetch(`http://127.0.0.1:${server.address().port}/api/v2/reels/not-an-object-id/endorse`, {
    method: 'PATCH', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ voterId: 'a-valid-voter-token' }),
  });
  assert.equal(response.status, 400);
  assert.match((await response.json()).error, /Invalid reel id/);
});

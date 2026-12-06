import assert from 'node:assert/strict';
const { MongoMemoryReplSet } = await import('mongodb-memory-server');
const mongoose = (await import('mongoose')).default;
const { EvidenceReel } = await import('./models/EvidenceReel.js');
const { AppealSignature } = await import('./models/AppealSignature.js');

let replSet;
let server;
let reel;
try {
  replSet = await MongoMemoryReplSet.create({ replSet: { count: 1, storageEngine: 'wiredTiger' } });
  await mongoose.connect(replSet.getUri('lab5_hw1_test'));
  await Promise.all([EvidenceReel.init(), AppealSignature.init()]);

  const suffix = `${Date.now()}-${Math.random().toString(16).slice(2)}`;
  reel = await EvidenceReel.create({
    video: { url: 'https://example.invalid/simulated.mp4', frameRate: 60 },
    player: 'Concurrency fixture', stage: 'Test', label: `Concurrency ${suffix}`,
    detail: 'Temporary integration fixture', kind: 'map',
    telemetry: { fps: 60, verticalRecoilDeg: 0, syncOffsetMs: 0 }, endorseCount: 0,
  });
  const voterId = `integration-${suffix}`;
  server = (await import('./app.js')).app.listen(0);
  const url = `http://127.0.0.1:${server.address().port}/api/v2/reels/${reel.id}/endorse`;
  const responses = await Promise.all(Array.from({ length: 12 }, () => fetch(url, {
    method: 'PATCH', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ voterId }),
  })));

  assert.equal(responses.filter(({ status }) => status === 200).length, 1);
  assert.equal(responses.filter(({ status }) => status === 409).length, 11);
  assert.equal((await EvidenceReel.findById(reel.id)).endorseCount, 1);
  assert.equal(await AppealSignature.countDocuments({ reelId: reel.id }), 1);
  console.log('Concurrent endorsement check passed: 1 success, 11 conflicts, counter=1, signature=1 (MongoDB Replica Set).');
} catch (error) {
  console.error('Replica Set concurrency check failed:', error.message);
  process.exitCode = 1;
} finally {
  if (server) await new Promise((resolve) => server.close(resolve));
  if (reel) {
    await EvidenceReel.deleteOne({ _id: reel.id });
    await AppealSignature.deleteMany({ reelId: reel.id });
  }
  await mongoose.disconnect();
  if (replSet) await replSet.stop();
}

import 'dotenv/config';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import { EvidenceReel } from './models/EvidenceReel.js';
import { AppealSignature } from './models/AppealSignature.js';

if (!process.env.MONGODB_URI) {
  console.error('Concurrency check requires MONGODB_URI for a MongoDB Replica Set.');
  process.exit(2);
}

let server;
let reel;
try {
  await mongoose.connect(process.env.MONGODB_URI);
  const hello = await mongoose.connection.db.admin().command({ hello: 1 });
  if (!hello.setName || !hello.logicalSessionTimeoutMinutes) {
    throw new Error('The connected MongoDB server is not a transaction-capable Replica Set.');
  }

  const suffix = `${Date.now()}-${Math.random().toString(16).slice(2)}`;
  reel = await EvidenceReel.create({
    video: { url: 'https://example.invalid/simulated.mp4', frameRate: 60 },
    player: 'Concurrency fixture', stage: 'Test', label: `Concurrency ${suffix}`,
    detail: 'Temporary integration fixture', kind: 'map',
    telemetry: { fps: 60, verticalRecoilDeg: 0, syncOffsetMs: 0 }, endorseCount: 0,
  });
  const voterId = `integration-${suffix}`;
  server = (await import('./app.js')).app.listen(0);
  const address = server.address();
  const url = `http://127.0.0.1:${address.port}/api/v2/reels/${reel.id}/endorse`;
  const responses = await Promise.all(Array.from({ length: 12 }, () => fetch(url, {
    method: 'PATCH', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ voterId }),
  })));

  assert.equal(responses.filter(({ status }) => status === 200).length, 1);
  assert.equal(responses.filter(({ status }) => status === 409).length, 11);
  assert.equal((await EvidenceReel.findById(reel.id)).endorseCount, 1);
  assert.equal(await AppealSignature.countDocuments({ reelId: reel.id }), 1);
  console.log('Concurrent endorsement check passed: 1 success, 11 conflicts, counter=1, signature=1.');
} catch (error) {
  console.error('Concurrency check failed:', error.message);
  process.exitCode = 1;
} finally {
  if (server) await new Promise((resolve) => server.close(resolve));
  if (reel) {
    await EvidenceReel.deleteOne({ _id: reel.id });
    await AppealSignature.deleteMany({ reelId: reel.id });
  }
  await mongoose.disconnect();
}

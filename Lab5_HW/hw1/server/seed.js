import 'dotenv/config';
import mongoose from 'mongoose';
import { readFile } from 'node:fs/promises';
import { AppealSignature } from './models/AppealSignature.js';
import { EvidenceReel } from './models/EvidenceReel.js';

if (!process.env.MONGODB_URI) {
  console.error('MONGODB_URI is required. Copy .env.example to .env before seeding.');
  process.exit(1);
}

try {
  await mongoose.connect(process.env.MONGODB_URI);
  const records = JSON.parse(await readFile(new URL('../public/evidence.json', import.meta.url), 'utf8'));
  const sampleVideo = 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4';

  for (const [index, { _id, ...record }] of records.entries()) {
    await EvidenceReel.updateOne({ label: record.label, player: record.player, stage: record.stage }, {
      $setOnInsert: {
        ...record,
        video: { url: sampleVideo, frameRate: 30 },
        telemetry: { fps: 60, verticalRecoilDeg: 0.42 + index * 0.08, syncOffsetMs: 8 + index },
        endorseCount: 0,
      },
    }, { upsert: true, runValidators: true });
  }
  await AppealSignature.init();
  console.log(`Seeded ${records.length} simulated evidence reels. The video is CC0 placeholder footage; telemetry is simulated.`);
} catch (error) {
  console.error('Seeding failed. A reachable MongoDB Replica Set is required.', error.message);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}

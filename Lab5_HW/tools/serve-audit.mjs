import express from '../hw1/node_modules/express/index.js';
import { MongoMemoryReplSet } from '../hw1/node_modules/mongodb-memory-server/index.js';
import mongoose from '../hw1/node_modules/mongoose/index.js';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { app } from '../hw1/server/app.js';
import { EvidenceReel } from '../hw1/server/models/EvidenceReel.js';
import { AppealSignature } from '../hw1/server/models/AppealSignature.js';
import { createApp } from '../hw3/server/app.js';

const repl = await MongoMemoryReplSet.create({ binary: { systemBinary: fileURLToPath(new URL('../hw1/node_modules/.cache/mongodb-memory-server/mongod-x64-win32-8.2.6.exe', import.meta.url)), version: '8.2.6' }, replSet: { count: 1, storageEngine: 'wiredTiger' } });
await mongoose.connect(repl.getUri('lab5_review'));
await Promise.all([EvidenceReel.init(), AppealSignature.init()]);
const records = JSON.parse(await readFile(new URL('../hw1/public/evidence.json', import.meta.url)));
for (const [i, { _id, ...record }] of records.entries()) {
  await EvidenceReel.create({ ...record,
    video: { url: 'http://127.0.0.1:4301/media/flower.mp4', frameRate: 30 },
    telemetry: { fps: 60, verticalRecoilDeg: .42 + i * .08, syncOffsetMs: 8 + i }, endorseCount: 0,
  });
}
const servers = [];
for (const i of process.env.HW3_EXTERNAL ? [1, 2] : [1, 2, 3]) {
  const serverApp = i === 1 ? app : express();
  serverApp.use(express.static(fileURLToPath(new URL(`../hw${i}/dist/`, import.meta.url))));
  if (i === 3) serverApp.use(createApp());
  servers.push(serverApp.listen(4300 + i, '127.0.0.1'));
}
console.log('Production audit URLs: http://127.0.0.1:4301 / :4302 / :4303; HW1 uses a real temporary MongoDB Replica Set.');
async function shutdown() {
  await Promise.all(servers.map(server => new Promise(resolve => server.close(resolve))));
  await mongoose.disconnect();
  await repl.stop();
  process.exit();
}
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);

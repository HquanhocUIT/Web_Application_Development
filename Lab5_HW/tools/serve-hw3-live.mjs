import { MongoMemoryReplSet } from '../hw1/node_modules/mongodb-memory-server/index.js';
import dotenv from '../hw3/node_modules/dotenv/lib/main.js';
import { fileURLToPath } from 'node:url';
import { mkdir, writeFile } from 'node:fs/promises';
import mongoose from '../hw3/node_modules/mongoose/index.js';
import { createApp } from '../hw3/server/app.js';
import { ensureRooms } from '../hw3/server/services/rooms.js';
import { createPusherClient } from '../hw3/server/services/pusher.js';
import { startRoomMessageChangeStream } from '../hw3/server/services/messageChangeStream.js';
import { initializeFirebaseAdmin } from '../hw3/server/services/firebaseAdmin.js';

const root = new URL('../', import.meta.url);
dotenv.config({ path: fileURLToPath(new URL('hw3/.env', root)), quiet: true });
const dbPath = new URL(`evidence/.runtime/mongo-hw3-${Date.now()}/`, root);
await mkdir(dbPath, { recursive: true });
const replica = await MongoMemoryReplSet.create({
  binary: { systemBinary: fileURLToPath(new URL('hw1/node_modules/.cache/mongodb-memory-server/mongod-x64-win32-8.2.6.exe', root)), version: '8.2.6' },
  instanceOpts: [{ dbPath: fileURLToPath(dbPath) }],
  replSet: { count: 1, storageEngine: 'wiredTiger' },
});
process.env.MONGODB_URI = replica.getUri('lab5_hw3_live');
process.env.PORT = '4303';
await writeFile(new URL('evidence/.runtime/hw3-mongo-uri.txt', root), process.env.MONGODB_URI);
initializeFirebaseAdmin();
await mongoose.connect(process.env.MONGODB_URI);
const rooms = await ensureRooms();
await Promise.all([mongoose.model('Room').init(), mongoose.model('Message').init()]);
const pusher = createPusherClient();
const observations = { startedAt: new Date().toISOString(), authorizations: [], published: [] };
const observationPath = new URL('evidence/hw3-live-server.json', root);
let saveQueue = Promise.resolve();
function saveObservations() { saveQueue = saveQueue.then(() => writeFile(observationPath, JSON.stringify(observations, null, 2))); }
const authorize = pusher.authorizeChannel.bind(pusher);
pusher.authorizeChannel = (socketId, channel, ...args) => {
  observations.authorizations.push({ socketId, channel, time: new Date().toISOString() });
  saveObservations();
  return authorize(socketId, channel, ...args);
};
const trigger = pusher.trigger.bind(pusher);
pusher.trigger = async (channel, event, message, ...args) => {
  const result = await trigger(channel, event, message, ...args);
  observations.published.push({ channel, event, messageId: message._id, time: new Date().toISOString() });
  saveObservations();
  return result;
};
const stream = startRoomMessageChangeStream(rooms, pusher);
const server = createApp(pusher).listen(4303, () => console.log('HW3 live audit: http://localhost:4303; real Firebase / MongoDB Change Streams / Pusher.'));
for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, async () => {
  await stream.close(); await new Promise(resolve => server.close(resolve));
  await mongoose.disconnect(); await replica.stop(); await saveQueue; process.exit();
});

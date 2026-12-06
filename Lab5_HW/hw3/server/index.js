import 'dotenv/config';
import mongoose from 'mongoose';
import { createApp } from './app.js';
import { ensureRooms } from './services/rooms.js';
import { createPusherClient } from './services/pusher.js';
import { startRoomMessageChangeStream } from './services/messageChangeStream.js';
import { initializeFirebaseAdmin } from './services/firebaseAdmin.js';

const port = Number(process.env.PORT) || 4000;
const mongoUri = process.env.MONGODB_URI;

if (!mongoUri) {
  console.error('MONGODB_URI is required. Configure a MongoDB Replica Set or Atlas URI in Lab5_HW/hw3/.env.');
  process.exit(1);
}

let httpServer;
let changeStream;
let shuttingDown = false;

async function start() {
  initializeFirebaseAdmin();
  const pusher = createPusherClient();
  const app = createApp(pusher);
  await mongoose.connect(mongoUri);

  const topology = await mongoose.connection.db.admin().command({ hello: 1 });
  if (!topology.setName && topology.msg !== 'isdbgrid') {
    throw new Error('MongoDB Change Streams require a Replica Set or Atlas. This server will not start real-time mode on a standalone MongoDB instance.');
  }

  const rooms = await ensureRooms();
  await Promise.all([mongoose.model('Room').init(), mongoose.model('Message').init()]);
  changeStream = startRoomMessageChangeStream(rooms, pusher);
  httpServer = app.listen(port, () => console.log(`HW3 API listening at http://localhost:${port}; Change Stream active for ${rooms.length} rooms.`));
}

async function shutdown(signal = 'shutdown') {
  if (shuttingDown) return;
  shuttingDown = true;
  console.log(`Shutting down HW3 API (${signal}).`);
  try {
    if (changeStream) await changeStream.close();
    if (httpServer) await new Promise((resolve, reject) => httpServer.close((error) => (error ? reject(error) : resolve())));
    await mongoose.disconnect();
  } catch (error) {
    console.error('Error during HW3 API shutdown:', error.message);
    process.exitCode = 1;
  }
}

process.once('SIGINT', () => void shutdown('SIGINT'));
process.once('SIGTERM', () => void shutdown('SIGTERM'));

start().catch(async (error) => {
  console.error(`HW3 API startup failed: ${error.message}`);
  await shutdown('startup failure');
  process.exitCode = 1;
});

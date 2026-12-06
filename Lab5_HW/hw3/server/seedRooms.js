import 'dotenv/config';
import mongoose from 'mongoose';
import { ensureRooms } from './services/rooms.js';

if (!process.env.MONGODB_URI) {
  console.error('MONGODB_URI is required. Configure a Replica Set or Atlas URI before seeding HW3 rooms.');
  process.exit(1);
}

try {
  await mongoose.connect(process.env.MONGODB_URI);
  const rooms = await ensureRooms();
  console.log(`Ensured ${rooms.length} HW3 rooms in MongoDB.`);
} catch (error) {
  console.error(`Could not seed rooms: ${error.message}`);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}

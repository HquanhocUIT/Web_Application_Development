import 'dotenv/config';
import mongoose from 'mongoose';
import { app } from './app.js';
import { AppealSignature } from './models/AppealSignature.js';
import { EvidenceReel } from './models/EvidenceReel.js';

const port = Number(process.env.PORT) || 3001;
const mongoUri = process.env.MONGODB_URI;

if (!mongoUri) {
  console.error('MONGODB_URI is required. Copy .env.example to .env and configure a Replica Set URI.');
  process.exit(1);
}

try {
  await mongoose.connect(mongoUri);
  await Promise.all([EvidenceReel.init(), AppealSignature.init()]);
  const server = app.listen(port, () => console.log(`HW1 API listening on http://localhost:${port}`));

  async function shutdown() {
    server.close();
    await mongoose.disconnect();
    process.exit(0);
  }

  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
} catch (error) {
  console.error('MongoDB connection failed. Endorsements require a MongoDB Replica Set for transactions. Check MONGODB_URI and Replica Set status.');
  console.error(error.message);
  process.exit(1);
}

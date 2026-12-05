import 'dotenv/config';
import mongoose from 'mongoose';
import app from './app.js';
import { seedDemoDossiers } from './seedDossiers.js';

const port = Number(process.env.PORT) || 3001;
const databaseName = process.env.MONGODB_DB_NAME || 'lab4_hw3';

async function startServer() {
  if (!process.env.MONGODB_URI) {
    throw new Error('MONGODB_URI is missing. Copy .env.example to .env and configure it.');
  }

  console.log(`Connecting to MongoDB database ${databaseName}...`);
  await mongoose.connect(process.env.MONGODB_URI, {
    dbName: databaseName,
    serverSelectionTimeoutMS: 15000,
  });
  await seedDemoDossiers();

  await new Promise((resolve, reject) => {
    const server = app.listen(port);
    server.once('listening', resolve);
    server.once('error', reject);
  });

  console.log(`HW3 API listening on http://localhost:${port}; database: ${databaseName}`);
}

startServer().catch(async (error) => {
  console.error('Unable to start HW3 API:', error.name || 'Error');
  await mongoose.disconnect();
  process.exitCode = 1;
});

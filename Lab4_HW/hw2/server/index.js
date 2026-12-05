import 'dotenv/config';
import mongoose from 'mongoose';
import app from './app.js';

const port = Number(process.env.PORT) || 3000;

async function startServer() {
  if (!process.env.MONGODB_URI) {
    throw new Error('MONGODB_URI is missing. Copy .env.example to .env and configure it.');
  }

  console.log('Connecting to MongoDB...');
  await mongoose.connect(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 15000 });
  console.log('MongoDB connected. Starting HTTP server...');

  await new Promise((resolve, reject) => {
    app.listen(port, (error) => {
      if (error) reject(error);
      else resolve();
    });
  });
  console.log(`HW2 API listening on http://localhost:${port} (${process.env.NODE_ENV || 'development'})`);
}

startServer().catch(async (error) => {
  console.error('Unable to start HW2 API:', error.message);
  await mongoose.disconnect();
  process.exitCode = 1;
});

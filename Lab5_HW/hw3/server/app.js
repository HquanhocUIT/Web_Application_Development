import express from 'express';
import compression from 'compression';
import { fileURLToPath } from 'node:url';
import { messagesRouter } from './routes/messages.js';
import { createPusherAuthRouter } from './routes/pusherAuth.js';

const allowedOrigins = new Set((process.env.CLIENT_ORIGINS ?? 'http://localhost:5173').split(',').map((origin) => origin.trim()));

export function createApp(pusher) {
  const app = express();
  app.use(compression());
  app.use((request, response, next) => {
    const origin = request.get('origin');
    if (origin && allowedOrigins.has(origin)) {
      response.setHeader('Access-Control-Allow-Origin', origin);
      response.setHeader('Vary', 'Origin');
      response.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
      response.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    }
    if (request.method === 'OPTIONS') return response.sendStatus(204);
    return next();
  });

  app.use(express.json({ limit: '8kb', strict: true }));
  app.use(express.urlencoded({ extended: false, limit: '8kb' }));
  app.get('/api/health', (_request, response) => response.json({ status: 'ok' }));
  app.use('/api/rooms', messagesRouter);
  if (pusher) app.use('/api/pusher', createPusherAuthRouter(pusher));
  app.use(express.static(fileURLToPath(new URL('../dist/', import.meta.url))));
  app.use((request, response) => response.status(404).json({ error: 'Route not found.' }));
  app.use((error, _request, response, _next) => {
    if (response.headersSent) return;
    const status = error.status ?? (error.type === 'entity.parse.failed' ? 400 : 500);
    if (status >= 500) console.error('HW3 API error:', error.message);
    response.status(status).json({ error: status >= 500 ? 'The request could not be completed.' : 'Invalid request.' });
  });

  return app;
}

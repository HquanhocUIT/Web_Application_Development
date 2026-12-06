import express from 'express';
import { reelsRouter } from './routes/reels.js';

const app = express();
app.use(express.json({ limit: '16kb' }));
app.use('/api/v2/reels', reelsRouter);
app.use((error, _request, response, _next) => {
  if (response.headersSent) return;
  const status = error.status ?? 500;
  if (status >= 500) console.error('API request failed:', error.message);
  response.status(status).json({ error: status >= 500 ? 'The request could not be completed.' : error.message });
});

export { app };

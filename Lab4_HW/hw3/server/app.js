import compression from 'compression';
import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import apiRouter from './routes/api.js';

const app = express();
const currentDirectory = path.dirname(fileURLToPath(import.meta.url));
const clientBuildDirectory = path.resolve(currentDirectory, '../dist');

app.disable('x-powered-by');
app.use(compression());
app.use(express.json({ limit: '20kb' }));
app.use('/api', apiRouter);
app.use('/api', (_request, response) => response.status(404).json({ error: 'API route was not found.' }));

if (process.env.NODE_ENV === 'production') {
  app.use(express.static(clientBuildDirectory));
  app.get('/{*path}', (_request, response) => {
    response.sendFile(path.join(clientBuildDirectory, 'index.html'));
  });
}

app.use((_request, response) => response.status(404).json({ error: 'Route was not found.' }));

app.use((error, _request, response, _next) => {
  if (error instanceof SyntaxError && 'body' in error) {
    return response.status(400).json({ error: 'Request body must contain valid JSON.' });
  }
  if (error.name === 'ValidationError' || error.name === 'CastError') {
    return response.status(400).json({ error: 'Request data is invalid.' });
  }

  console.error('HW3 API request failed:', error.name || 'Error');
  response.status(500).json({ error: 'The server could not complete the request.' });
});

export default app;

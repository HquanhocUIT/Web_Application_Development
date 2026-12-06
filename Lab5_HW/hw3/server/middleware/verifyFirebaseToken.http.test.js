import test from 'node:test';
import assert from 'node:assert/strict';
import { createApp } from '../app.js';

test('chat and Pusher authorization HTTP endpoints reject missing and invalid Bearer tokens', async (context) => {
  const app = createApp({ authorizeChannel: () => ({ auth: 'test-signature' }) });
  const server = app.listen(0);
  await new Promise((resolve) => server.once('listening', resolve));
  context.after(() => new Promise((resolve, reject) => server.close((error) => (error ? reject(error) : resolve()))));

  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}`;
  const routes = [
    { url: '/api/rooms/community-appeal-hub/messages', method: 'GET' },
    { url: '/api/rooms/community-appeal-hub/messages', method: 'POST', body: JSON.stringify({ text: 'hello' }) },
    { url: '/api/pusher/auth', method: 'POST', body: 'socket_id=1.2&channel_name=private-room-community-appeal-hub', headers: { 'Content-Type': 'application/x-www-form-urlencoded' } },
  ];

  for (const route of routes) {
    const missing = await fetch(`${baseUrl}${route.url}`, { method: route.method, body: route.body, headers: route.headers });
    assert.equal(missing.status, 401, `${route.method} ${route.url} without auth`);

    const invalid = await fetch(`${baseUrl}${route.url}`, {
      method: route.method,
      body: route.body,
      headers: { ...route.headers, Authorization: 'Bearer invalid-token' },
    });
    assert.equal(invalid.status, 401, `${route.method} ${route.url} with invalid auth`);
  }
});

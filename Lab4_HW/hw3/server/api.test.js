import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import Appeal from './models/Appeal.js';
import app from './app.js';

let server;
let baseUrl;

before(async () => {
  server = app.listen(0, '127.0.0.1');
  await new Promise((resolve, reject) => {
    server.once('listening', resolve);
    server.once('error', reject);
  });
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  if (server?.listening) await new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
});

test('health endpoint reports the API status', async () => {
  const response = await fetch(`${baseUrl}/api/health`);
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { status: 'ok' });
});

test('appeal submission rejects incomplete or invalid data before database access', async () => {
  const response = await fetch(`${baseUrl}/api/appeals`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ playerID: 'Himass', appealType: 'made-up', grounds: 'short', requestedOutcome: 'unknown' }),
  });

  assert.equal(response.status, 400);
  assert.match((await response.json()).error, /appeal category/i);
});

test('appeal status endpoint rejects malformed IDs', async () => {
  const response = await fetch(`${baseUrl}/api/appeals/not-an-object-id`);
  assert.equal(response.status, 400);
  assert.match((await response.json()).error, /appeal ID/i);
});

test('Mongoose enforces appeal length and enumerated status rules', async () => {
  const appeal = new Appeal({
    dossier: '507f1f77bcf86cd799439011',
    playerID: 'Himass',
    appealType: 'penalty-review',
    grounds: 'too short',
    requestedOutcome: 'reassess',
    status: 'not-a-status',
    submittedAt: new Date(),
    slaDeadline: new Date(Date.now() + 60_000),
  });

  await assert.rejects(appeal.validate(), (error) => {
    assert.equal(error.errors.grounds.kind, 'minlength');
    assert.equal(error.errors.status.kind, 'enum');
    return true;
  });
});

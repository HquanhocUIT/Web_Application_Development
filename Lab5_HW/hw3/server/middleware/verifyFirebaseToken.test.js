import test from 'node:test';
import assert from 'node:assert/strict';
import { createVerifyFirebaseToken } from './verifyFirebaseToken.js';

function createResponse() {
  return {
    statusCode: 200,
    body: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(body) {
      this.body = body;
      return this;
    },
  };
}

test('missing authorization header returns 401 without calling verifier', async () => {
  let verificationCalls = 0;
  const middleware = createVerifyFirebaseToken(async () => { verificationCalls += 1; });
  const response = createResponse();
  let nextCalled = false;

  await middleware({ get: () => undefined }, response, () => { nextCalled = true; });

  assert.equal(response.statusCode, 401);
  assert.equal(verificationCalls, 0);
  assert.equal(nextCalled, false);
});

test('non-Bearer and empty Bearer headers return 401', async () => {
  const middleware = createVerifyFirebaseToken(async () => ({ uid: 'unexpected' }));
  for (const authorization of ['Basic abc', 'Bearer ', 'Bearer abc extra']) {
    const response = createResponse();
    let nextCalled = false;
    await middleware({ get: () => authorization }, response, () => { nextCalled = true; });
    assert.equal(response.statusCode, 401, authorization);
    assert.equal(nextCalled, false, authorization);
  }
});

test('rejected token verification returns 401', async () => {
  const middleware = createVerifyFirebaseToken(async () => { throw new Error('token rejected'); });
  const response = createResponse();
  let nextCalled = false;

  await middleware({ get: () => 'Bearer invalid-token' }, response, () => { nextCalled = true; });

  assert.equal(response.statusCode, 401);
  assert.equal(nextCalled, false);
});

test('valid token attaches only the verified identity before continuing', async () => {
  const decodedToken = { uid: 'firebase-user-17', name: 'Verified Person', email: 'person@example.test' };
  const middleware = createVerifyFirebaseToken(async (token) => {
    assert.equal(token, 'valid-token');
    return decodedToken;
  });
  const request = { get: () => 'Bearer valid-token', body: { userId: 'attacker-controlled' } };
  const response = createResponse();
  let nextCalled = false;

  await middleware(request, response, () => { nextCalled = true; });

  assert.equal(nextCalled, true);
  assert.equal(request.user, decodedToken);
  assert.notEqual(request.user.uid, request.body.userId);
});

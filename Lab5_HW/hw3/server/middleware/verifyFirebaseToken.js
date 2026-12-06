import { getAuth } from 'firebase-admin/auth';

export function createVerifyFirebaseToken(verifyIdToken) {
  return async function verifyFirebaseToken(request, response, next) {
    const authorization = request.get('authorization') ?? '';
    const match = /^Bearer\s+([^\s]+)$/i.exec(authorization);
    if (!match) return response.status(401).json({ error: 'A valid Bearer token is required.' });

    try {
      request.user = await verifyIdToken(match[1]);
      return next();
    } catch {
      return response.status(401).json({ error: 'The Firebase ID token is invalid or expired.' });
    }
  };
}

export const verifyFirebaseToken = createVerifyFirebaseToken((token) => getAuth().verifyIdToken(token));

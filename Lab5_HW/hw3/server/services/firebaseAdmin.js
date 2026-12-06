import { applicationDefault, getApps, initializeApp } from 'firebase-admin/app';

export function initializeFirebaseAdmin(env = process.env) {
  if (getApps().length) return getApps()[0];
  const projectId = env.FIREBASE_PROJECT_ID || env.GOOGLE_CLOUD_PROJECT;
  if (!projectId) throw new Error('FIREBASE_PROJECT_ID (or GOOGLE_CLOUD_PROJECT) is required for Firebase Admin verification.');
  return initializeApp({ credential: applicationDefault(), projectId });
}

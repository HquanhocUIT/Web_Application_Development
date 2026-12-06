import { getApp, getApps, initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider, onIdTokenChanged, signInWithPopup, signOut } from 'firebase/auth';

const config = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

export const firebaseConfigured = Object.values(config).every(Boolean);
export const firebaseApp = firebaseConfigured
  ? (getApps().length ? getApp() : initializeApp(config))
  : null;
export const auth = firebaseApp ? getAuth(firebaseApp) : null;
let currentIdToken = '';

export async function loginWithGoogle() {
  if (!auth) throw new Error('Firebase client configuration is missing.');
  return signInWithPopup(auth, new GoogleAuthProvider());
}

export async function logoutUser() {
  if (!auth) throw new Error('Firebase client configuration is missing.');
  await signOut(auth);
}

export async function getFirebaseIdToken() {
  const user = auth?.currentUser;
  if (!user) throw new Error('Sign in with Google before using chat.');
  currentIdToken = await user.getIdToken();
  return currentIdToken;
}

export function cacheFirebaseIdToken(token) {
  currentIdToken = token || '';
}

export function getCachedFirebaseIdToken() {
  if (!currentIdToken) throw new Error('Firebase ID token is not ready yet.');
  return currentIdToken;
}

export function listenForIdTokenChange(callback) {
  if (!auth) return () => {};
  return onIdTokenChanged(auth, callback);
}

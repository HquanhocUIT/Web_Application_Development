import { getApp, getApps, initializeApp } from 'firebase/app';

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
let auth = null;
let authSdkPromise = null;
let currentIdToken = '';

async function loadAuthSdk() {
  if (!firebaseApp) throw new Error('Firebase client configuration is missing.');
  if (!authSdkPromise) {
    authSdkPromise = import('firebase/auth').then((sdk) => {
      auth = sdk.initializeAuth(firebaseApp, {
        persistence: [sdk.indexedDBLocalPersistence, sdk.browserLocalPersistence, sdk.browserSessionPersistence],
      });
      return sdk;
    }).catch((error) => { authSdkPromise = null; throw error; });
  }
  return authSdkPromise;
}

export async function loginWithGoogle() {
  const { signInWithPopup, GoogleAuthProvider, browserPopupRedirectResolver } = await loadAuthSdk();
  return signInWithPopup(auth, new GoogleAuthProvider(), browserPopupRedirectResolver);
}

export async function logoutUser() {
  const { signOut } = await loadAuthSdk();
  await signOut(auth);
}

export async function getFirebaseIdToken() {
  await loadAuthSdk();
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

export function listenForIdTokenChange(callback, onError = () => {}) {
  let active = true;
  let unsubscribe = () => {};
  async function subscribe() {
    try {
      const { onIdTokenChanged } = await loadAuthSdk();
      if (active) unsubscribe = onIdTokenChanged(auth, callback, onError);
    } catch (error) {
      if (active) onError(error);
    }
  }
  void subscribe();
  return () => { active = false; unsubscribe(); };
}

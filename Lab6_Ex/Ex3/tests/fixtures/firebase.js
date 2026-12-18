const listeners = new Set()
const auth = { currentUser: null }

export const initializeApp = () => ({})
export const getApps = () => []
export const getApp = initializeApp
export const getAuth = () => auth

export function onAuthStateChanged(_auth, listener) {
  listeners.add(listener)
  listener(auth.currentUser)
  return () => listeners.delete(listener)
}

export async function signInWithEmailAndPassword() {
  auth.currentUser = { uid: 'test-author', email: 'qa@example.test', getIdToken: async () => 'test-id-token' }
  for (const listener of listeners) listener(auth.currentUser)
  return { user: auth.currentUser }
}

export const createUserWithEmailAndPassword = signInWithEmailAndPassword
export async function updateProfile() {}
export async function signOut() {
  auth.currentUser = null
  for (const listener of listeners) listener(null)
}

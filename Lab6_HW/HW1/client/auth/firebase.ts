import * as z from 'zod/mini'
import type { LoadAuthAdapter } from './adapter.js'

const publicConfig = z.strictObject({
  apiKey: z.string().check(z.minLength(1), z.maxLength(256)),
  authDomain: z.string().check(z.minLength(1), z.maxLength(253), z.regex(/^[a-z0-9.-]+$/i)),
  projectId: z.string().check(z.minLength(1), z.maxLength(128)),
})
let loaded: ReturnType<LoadAuthAdapter> | undefined

// Adapted from Lab6_Ex/Ex0. SDK imports/persistence are initialized only when configured.
export const loadFirebaseAuth: LoadAuthAdapter = () => {
  const config = publicConfig.safeParse({
    apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
    authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
    projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  })
  if (!config.success) return Promise.resolve(null)
  loaded ??= (async () => {
    const [{ getApps, getApp, initializeApp }, sdk] = await Promise.all([import('firebase/app'), import('firebase/auth')])
    const existing = getApps().some((app) => app.name === 'lab6-hw1')
    const app = existing ? getApp('lab6-hw1') : initializeApp(config.data, 'lab6-hw1')
    const auth = existing ? sdk.getAuth(app) : sdk.initializeAuth(app, { persistence: sdk.browserSessionPersistence })
    return {
      subscribe: (next, error) => sdk.onIdTokenChanged(auth, next, error),
      signIn: async (email, password) => { await sdk.signInWithEmailAndPassword(auth, email, password) },
      signOut: () => sdk.signOut(auth),
    }
  })()
  return loaded
}

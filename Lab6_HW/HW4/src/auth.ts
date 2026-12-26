import * as z from 'zod/mini'
import type { Auth, User } from 'firebase/auth'
const config = z.object({ apiKey: z.string().check(z.minLength(1)), authDomain: z.string().check(z.regex(/^[a-zA-Z0-9.-]+$/)), projectId: z.string().check(z.minLength(1)) }).safeParse({
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY, authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN, projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
})
export const authConfigured = config.success
let connection: Promise<Auth> | undefined
async function getClient() {
  if (!config.success) throw new Error('Firebase is not configured.')
  connection ??= Promise.all([import('firebase/app'), import('firebase/auth')]).then(async ([app, auth]) => {
    const client = auth.initializeAuth(app.initializeApp(config.data), { persistence: auth.inMemoryPersistence })
    return client
  })
  return connection
}
export async function login(email: string, password: string): Promise<User> {
  const parsed = z.object({ email: z.email().check(z.maxLength(254)), password: z.string().check(z.minLength(1), z.maxLength(256)) }).parse({ email, password })
  const [auth, client] = await Promise.all([import('firebase/auth'), getClient()])
  return (await auth.signInWithEmailAndPassword(client, parsed.email, parsed.password)).user
}
export async function logout() { const [auth, client] = await Promise.all([import('firebase/auth'), getClient()]); await auth.signOut(client) }

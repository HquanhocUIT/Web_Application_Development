import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import * as z from 'zod/mini'
import { signInSchema } from '../../shared/contracts.js'
import { SessionError, type AuthAdapter, type AuthUser, type LoadAuthAdapter } from './adapter.js'
import { loadFirebaseAuth } from './firebase.js'

interface SessionState {
  status: 'loading' | 'ready' | 'unavailable' | 'error'
  user: { uid: string; displayName: string | null } | null
  error: string
}
export interface AuthContextValue extends SessionState {
  getToken(forceRefresh?: boolean, expectedUid?: string): Promise<string>
  signIn(email: string, password: string): Promise<void>
  signOut(): Promise<void>
}
const tokenSchema = z.string().check(z.minLength(1), z.maxLength(8192), z.regex(/^[^\s,]+$/))
const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children, loadAdapter = loadFirebaseAuth }: { children: ReactNode; loadAdapter?: LoadAuthAdapter }) {
  const [state, setState] = useState<SessionState>({ status: 'loading', user: null, error: '' })
  const adapter = useRef<AuthAdapter | null>(null)
  const liveUser = useRef<AuthUser | null>(null)
  const epoch = useRef(0)
  const active = useRef(false)
  const signingOut = useRef(false)

  useEffect(() => {
    let disposed = false
    let unsubscribe: (() => void) | undefined
    active.current = true
    void loadAdapter().then((nextAdapter) => {
      if (disposed) return
      adapter.current = nextAdapter
      if (!nextAdapter) { setState({ status: 'unavailable', user: null, error: '' }); return }
      unsubscribe = nextAdapter.subscribe((user) => {
        if (disposed || (signingOut.current && user)) return
        if (user?.uid !== liveUser.current?.uid) epoch.current++
        liveUser.current = user
        setState({ status: 'ready', user: user ? { uid: user.uid, displayName: user.displayName } : null, error: '' })
      }, () => {
        if (disposed) return
        epoch.current++
        liveUser.current = null
        setState({ status: 'error', user: null, error: 'Your session could not load. Reload and sign in again.' })
      })
    }).catch(() => {
      if (!disposed) setState({ status: 'error', user: null, error: 'Sign-in is unavailable. Reload to try again.' })
    })
    return () => {
      disposed = true
      active.current = false
      epoch.current++
      liveUser.current = null
      adapter.current = null
      unsubscribe?.()
    }
  }, [loadAdapter])

  const getToken = useCallback(async (forceRefresh = false, expectedUid?: string) => {
    const user = liveUser.current
    const generation = epoch.current
    if (!user || !active.current || signingOut.current || (expectedUid && expectedUid !== user.uid)) throw new SessionError()
    let token: string
    try { token = tokenSchema.parse(await user.getIdToken(forceRefresh)) } catch { throw new SessionError() }
    if (!active.current || generation !== epoch.current || liveUser.current?.uid !== user.uid || signingOut.current) throw new SessionError()
    return token
  }, [])
  const signIn = useCallback(async (email: string, password: string) => {
    const input = signInSchema.parse({ email, password })
    if (!adapter.current || signingOut.current) throw new SessionError()
    await adapter.current.signIn(input.email, input.password)
  }, [])
  const signOut = useCallback(async () => {
    const currentAdapter = adapter.current
    const prior = liveUser.current
    if (!currentAdapter || signingOut.current) return
    signingOut.current = true
    const generation = ++epoch.current
    liveUser.current = null
    setState({ status: 'ready', user: null, error: '' })
    try { await currentAdapter.signOut() } catch {
      if (active.current && generation === epoch.current) {
        liveUser.current = prior
        setState({ status: 'ready', user: prior ? { uid: prior.uid, displayName: prior.displayName } : null, error: 'Sign-out did not complete. Try again.' })
      }
      throw new SessionError()
    } finally { signingOut.current = false }
  }, [])
  const value = useMemo(() => ({ ...state, getToken, signIn, signOut }), [state, getToken, signIn, signOut])
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth(): AuthContextValue {
  const value = useContext(AuthContext)
  if (!value) throw new Error('AuthProvider is required.')
  return value
}

export interface AuthUser {
  uid: string
  displayName: string | null
  getIdToken(forceRefresh?: boolean): Promise<string>
}
export interface AuthAdapter {
  subscribe(next: (user: AuthUser | null) => void, error: () => void): () => void
  signIn(email: string, password: string): Promise<void>
  signOut(): Promise<void>
}
export type LoadAuthAdapter = () => Promise<AuthAdapter | null>

export class SessionError extends Error {
  constructor() { super('Your session changed or expired. Sign in again before retrying.'); this.name = 'SessionError' }
}

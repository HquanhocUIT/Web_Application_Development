import { useId, useRef, useState, type FormEvent } from 'react'
import { signInSchema } from '../../shared/contracts.js'
import { useAuth } from './AuthProvider.js'

export function AuthPanel() {
  const auth = useAuth()
  const id = useId()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [fields, setFields] = useState<{ email?: string; password?: string }>({})
  const emailInput = useRef<HTMLInputElement>(null)
  const passwordInput = useRef<HTMLInputElement>(null)
  async function submit(event: FormEvent) {
    event.preventDefault()
    if (busy) return
    const parsed = signInSchema.safeParse({ email, password })
    if (!parsed.success) {
      setFields({
        email: parsed.error.issues.some((issue) => issue.path[0] === 'email') ? 'Enter a valid email address.' : undefined,
        password: parsed.error.issues.some((issue) => issue.path[0] === 'password') ? 'Enter your password (up to 128 characters).' : undefined,
      })
      setError('Check the sign-in fields.')
      if (parsed.error.issues.some((issue) => issue.path[0] === 'email')) emailInput.current?.focus()
      else passwordInput.current?.focus()
      return
    }
    setFields({}); setError(''); setBusy(true)
    try { await auth.signIn(parsed.data.email, parsed.data.password); setEmail('') }
    catch { setError('Sign-in failed. Check your details and try again.') }
    finally { setPassword(''); setBusy(false) }
  }
  if (auth.status === 'loading') return <p role="status">Checking your session…</p>
  if (auth.status === 'unavailable') return <p role="status">Sign-in is not configured for this environment.</p>
  if (auth.status === 'error') return <p role="alert">{auth.error}</p>
  return (
    <section aria-labelledby={`${id}-heading`} className="session-panel">
      <h2 id={`${id}-heading`}>{auth.user ? 'Your session' : 'Sign in to share media'}</h2>
      {auth.user ? <>
        <p>Signed in as {auth.user.displayName || 'Community member'}.</p>
        <button type="button" disabled={busy} onClick={() => {
          setBusy(true); setError('')
          void auth.signOut().catch(() => setError('Sign-out did not complete. Try again.')).finally(() => setBusy(false))
        }}>Sign out</button>
      </> : <form onSubmit={(event) => { void submit(event) }} noValidate>
        <label htmlFor={`${id}-email`}>Email</label>
        <input ref={emailInput} id={`${id}-email`} type="email" autoComplete="username" value={email} onChange={(event) => setEmail(event.target.value)}
          aria-invalid={Boolean(fields.email)} aria-describedby={fields.email ? `${id}-email-error` : undefined} required />
        {fields.email && <p id={`${id}-email-error`}>{fields.email}</p>}
        <label htmlFor={`${id}-password`}>Password</label>
        <input ref={passwordInput} id={`${id}-password`} type="password" autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)}
          aria-invalid={Boolean(fields.password)} aria-describedby={fields.password ? `${id}-password-error` : undefined} required />
        {fields.password && <p id={`${id}-password-error`}>{fields.password}</p>}
        <button type="submit" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button>
      </form>}
      {(error || auth.error) && <p role="alert">{error || auth.error}</p>}
    </section>
  )
}

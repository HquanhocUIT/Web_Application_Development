import { useEffect, useId, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { useAuth } from '../auth/AuthContext'

type AuthMode = 'sign-in' | 'sign-up'

function AuthDialog({ initialMode, onClose }: { initialMode: AuthMode; onClose: () => void }) {
  const { signIn, signUp } = useAuth()
  const dialogRef = useRef<HTMLDialogElement>(null)
  const id = useId()
  const [mode, setMode] = useState(initialMode)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const signingUp = mode === 'sign-up'
  const title = signingUp ? 'Create account' : 'Sign in'

  useEffect(() => {
    const dialog = dialogRef.current
    if (dialog && !dialog.open) dialog.showModal()
  }, [])

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (submitting) return

    setSubmitting(true)
    setError('')
    try {
      if (signingUp) await signUp(name, email, password)
      else await signIn(email, password)
      dialogRef.current?.close()
    } catch (authError) {
      setError(authError instanceof Error ? authError.message : 'Authentication failed.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <dialog ref={dialogRef} className="auth-dialog" aria-labelledby={`${id}-title`} onClose={onClose}>
      <h2 id={`${id}-title`}>{title}</h2>
      <form className="auth-form" onSubmit={handleSubmit}>
        {signingUp && (
          <div className="auth-field">
            <label htmlFor={`${id}-name`}>Display name</label>
            <input id={`${id}-name`} autoComplete="name" value={name} onChange={(event) => setName(event.target.value)} required maxLength={60} />
          </div>
        )}
        <div className="auth-field">
          <label htmlFor={`${id}-email`}>Email address</label>
          <input id={`${id}-email`} type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} required />
        </div>
        <div className="auth-field">
          <label htmlFor={`${id}-password`}>Password</label>
          <input id={`${id}-password`} type="password" autoComplete={signingUp ? 'new-password' : 'current-password'} value={password} onChange={(event) => setPassword(event.target.value)} required minLength={6} />
        </div>
        {error && <p className="form-error" role="alert">{error}</p>}
        <button className="primary-button" type="submit" disabled={submitting}>
          {submitting ? 'Please wait…' : title}
        </button>
      </form>
      <p className="auth-switch">
        {signingUp ? 'Already have an account?' : 'New to Commonroom?'}{' '}
        <button
          type="button"
          disabled={submitting}
          onClick={() => {
            setMode(signingUp ? 'sign-in' : 'sign-up')
            setError('')
          }}
        >
          {signingUp ? 'Sign in' : 'Create an account'}
        </button>
      </p>
      <button className="auth-close" type="button" onClick={() => dialogRef.current?.close()}>Close</button>
    </dialog>
  )
}

function AuthForm() {
  const [dialogMode, setDialogMode] = useState<AuthMode | null>(null)

  return (
    <main className="auth-layout">
      <section className="auth-card" aria-labelledby="auth-title">
        <span className="brand-mark" aria-hidden="true">M</span>
        <p className="eyebrow">A QUIETER CORNER OF THE INTERNET</p>
        <h1 id="auth-title">Make room<br />for conversation.</h1>
        <p className="auth-intro">Small groups, thoughtful messages, and a little more room to listen.</p>
        <div className="auth-actions">
          <button className="primary-button" type="button" aria-haspopup="dialog" onClick={() => setDialogMode('sign-in')}>Sign in</button>
          <button className="auth-secondary" type="button" aria-haspopup="dialog" onClick={() => setDialogMode('sign-up')}>Create account</button>
        </div>
      </section>
      <aside className="auth-aside" aria-label="About Commonroom">
        <div className="orbit orbit--one" />
        <div className="orbit orbit--two" />
        <div className="orbit orbit--three" />
        <p className="aside-quote">“The best conversations leave space for everyone.”</p>
        <span className="aside-caption">PRIVATE BY DESIGN · PRESENT BY CHOICE</span>
      </aside>
      {dialogMode && <AuthDialog initialMode={dialogMode} onClose={() => setDialogMode(null)} />}
    </main>
  )
}

export default AuthForm

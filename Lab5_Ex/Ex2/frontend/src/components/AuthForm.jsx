import { useState } from 'react'
import { useAuth } from '../auth/AuthContext.jsx'

function AuthForm() {
  const { signIn, signUp } = useAuth()
  const [mode, setMode] = useState('sign-in')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    setSubmitting(true)
    setError('')
    try {
      if (mode === 'sign-up') await signUp(name, email, password)
      else await signIn(email, password)
    } catch (authError) {
      setError(authError.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main className="auth-layout">
      <section className="auth-card" aria-labelledby="auth-title">
        <span className="brand-mark" aria-hidden="true">M</span>
        <p className="eyebrow">A QUIETER CORNER OF THE INTERNET</p>
        <h1 id="auth-title">Make room<br />for conversation.</h1>
        <p className="auth-intro">Small groups, thoughtful messages, and a little more room to listen.</p>
        <form className="auth-form" onSubmit={handleSubmit}>
          {mode === 'sign-up' && (
            <label>
              Display name
              <input autoComplete="name" value={name} onChange={(event) => setName(event.target.value)} required maxLength={60} />
            </label>
          )}
          <label>
            Email address
            <input type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} required />
          </label>
          <label>
            Password
            <input type="password" autoComplete={mode === 'sign-up' ? 'new-password' : 'current-password'} value={password} onChange={(event) => setPassword(event.target.value)} required minLength={6} />
          </label>
          {error && <p className="form-error" role="alert">{error}</p>}
          <button className="primary-button" type="submit" disabled={submitting}>
            {submitting ? 'Please wait…' : mode === 'sign-up' ? 'Create account' : 'Sign in'}
          </button>
        </form>
        <p className="auth-switch">
          {mode === 'sign-up' ? 'Already have an account?' : 'New to Commonroom?'}{' '}
          <button type="button" onClick={() => { setMode(mode === 'sign-up' ? 'sign-in' : 'sign-up'); setError('') }}>
            {mode === 'sign-up' ? 'Sign in' : 'Create an account'}
          </button>
        </p>
      </section>
      <aside className="auth-aside" aria-label="About Commonroom">
        <div className="orbit orbit--one" />
        <div className="orbit orbit--two" />
        <div className="orbit orbit--three" />
        <p className="aside-quote">“The best conversations leave space for everyone.”</p>
        <span className="aside-caption">PRIVATE BY DESIGN · PRESENT BY CHOICE</span>
      </aside>
    </main>
  )
}

export default AuthForm

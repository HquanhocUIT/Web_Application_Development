import { useState } from 'react'
import { AuthProvider, useAuth } from './auth/AuthContext'
import AuthForm from './components/AuthForm'
import { firebaseConfigured } from './firebase'
import './index.css'

function AppContent() {
  const { user, loading, signOut } = useAuth()
  const [signOutError, setSignOutError] = useState('')

  async function handleSignOut() {
    setSignOutError('')
    try {
      await signOut()
    } catch (error) {
      setSignOutError(error instanceof Error ? error.message : 'Unable to sign out.')
    }
  }

  if (!firebaseConfigured) {
    return (
      <main className="config-screen">
        <span className="brand-mark" aria-hidden="true">M</span>
        <h1>Connect your Firebase project</h1>
        <p>Copy <code>.env.example</code> to <code>.env.local</code> and fill in your Firebase web app settings to enable sign in.</p>
      </main>
    )
  }

  if (loading) {
    return <main className="loading-screen" role="status">Preparing your room…</main>
  }

  if (!user) return <AuthForm />

  return (
    <main className="config-screen">
      <span className="brand-mark" aria-hidden="true">M</span>
      <h1>Signed in</h1>
      <p>{user.email}</p>
      {signOutError && <p className="form-error" role="alert">{signOutError}</p>}
      <button className="primary-button" type="button" onClick={handleSignOut}>Sign out</button>
    </main>
  )
}

export default function App() {
  return <AuthProvider><AppContent /></AuthProvider>
}

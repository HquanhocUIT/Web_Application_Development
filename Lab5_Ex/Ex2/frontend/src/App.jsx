import { AuthProvider, useAuth } from './auth/AuthContext.jsx'
import AuthForm from './components/AuthForm.jsx'
import ChatShell from './components/ChatShell.jsx'
import { firebaseConfigured } from './firebase.js'
import './index.css'

function AppContent() {
  const { user, loading } = useAuth()

  if (!firebaseConfigured) {
    return (
      <main className="config-screen">
        <span className="brand-mark" aria-hidden="true">M</span>
        <h1>Connect your Firebase project</h1>
        <p>Copy <code>frontend/.env.example</code> to <code>frontend/.env</code> and add your Firebase web app settings to enable sign in.</p>
      </main>
    )
  }

  if (loading) {
    return <main className="loading-screen" role="status">Preparing your room…</main>
  }

  return user ? <ChatShell key={user.uid} /> : <AuthForm />
}

function App() {
  return <AuthProvider><AppContent /></AuthProvider>
}

export default App

import { useState, type FormEvent } from 'react'
import type { User } from 'firebase/auth'
import { EvidencePostCard, postSchema, type Post } from './components/EvidencePostCard.js'
import { Stories } from './components/Stories.js'
import { UploadComposer } from './components/UploadComposer.js'
import { authConfigured, login, logout } from './auth.js'
import * as z from 'zod/mini'
const demo = z.array(postSchema).parse([
  { _id: 'courtyard', username: 'Mira · fictional contributor', createdAt: '2026-12-01T08:00:00Z', mediaUrl: '/media/courtyard.svg', caption: 'A quiet courtyard, drawn for this demo. Keeping the surroundings in frame helps a story keep its context.' },
  { _id: 'plaza', username: 'Owen · fictional contributor', createdAt: '2026-11-30T10:30:00Z', mediaUrl: '/media/plaza.svg', caption: 'An original illustration of a gathering place. Pause, read the context, and make room for another perspective.' },
])
export function App() {
  const [posts, setPosts] = useState<Post[]>(demo), [reverse, setReverse] = useState(false), [user, setUser] = useState<User | null>(null)
  const [email, setEmail] = useState(''), [password, setPassword] = useState(''), [authError, setAuthError] = useState(''), [signingIn, setSigningIn] = useState(false)
  async function signIn(event: FormEvent) {
    event.preventDefault(); setSigningIn(true); setAuthError('')
    try { setUser(await login(email, password)); setPassword('') }
    catch { setAuthError('Unable to sign in. Check your email, password and Firebase configuration.') }
    finally { setSigningIn(false) }
  }
  async function signOut() { try { await logout(); setUser(null) } catch { setAuthError('Sign out failed. Please retry.') } }
  const ordered = reverse ? [...posts].reverse() : posts
  return <><a className="skip-link" href="#main">Skip to content</a><header className="site-header"><a className="brand" href="#main"><span aria-hidden="true">E.</span><strong>THE EVIDENCE FEED<small>#JusticeForHimassTanVuu</small></strong></a><nav aria-label="Main"><a href="#feed">Feed</a><a href="#stories">Stories</a><a href="#share">Share media</a></nav><span className="tag demo-badge">Fictional demo</span></header>
    <main id="main"><section className="hero"><p className="eyebrow">Context matters. People matter.</p><h1>Every perspective.<br /><em>A little more clarity.</em></h1><p>A thoughtful space to look closer, keep context and share with care.</p><p className="demo-note">Original fictional content. Personal verification marks do not authenticate evidence.</p></section>
      <div className="page-grid"><div className="feed-column"><Stories /><section id="feed" aria-labelledby="feed-title"><div className="section-heading"><div><p className="eyebrow">The bigger picture</p><h2 id="feed-title">Community feed</h2></div><button type="button" className="secondary" aria-pressed={reverse} onClick={() => setReverse((value) => !value)}>Reverse order</button></div><p className="hint">Demo posts and local uploads. Review marks remain attached to each post while reordering.</p><div className="feed">{ordered.map((post) => <EvidencePostCard key={post._id} post={post} />)}</div></section></div>
        <aside aria-label="Participation"><section className="panel auth-panel" aria-labelledby="auth-title"><p className="eyebrow">Your place in the conversation</p><h2 id="auth-title">{user ? 'You’re signed in' : 'Join with care'}</h2>{user ? <><p>Firebase session active. Media is sent directly to Cloudinary.</p><button type="button" onClick={() => { void signOut() }}>Sign out</button></> : <><p className="hint">{authConfigured ? 'Use an existing Firebase email/password account. Sessions stay in memory.' : 'Firebase is not configured. Explore the fictional feed; live uploads require operator configuration.'}</p><form onSubmit={(event) => { void signIn(event) }}><label htmlFor="email">Email</label><input id="email" type="email" autoComplete="username" required maxLength={254} value={email} onChange={(event) => setEmail(event.target.value)} disabled={!authConfigured || signingIn} /><label htmlFor="password">Password</label><input id="password" type="password" autoComplete="current-password" required maxLength={256} value={password} onChange={(event) => setPassword(event.target.value)} disabled={!authConfigured || signingIn} /><button type="submit" disabled={!authConfigured || signingIn}>{signingIn ? 'Signing in…' : 'Sign in'}</button></form></>}{authError && <p role="alert">{authError}</p>}</section><UploadComposer user={user} onPost={(post) => setPosts((value) => [postSchema.parse(post), ...value])} /><section className="panel principles"><p className="eyebrow">A shared responsibility</p><h2>Look closer. Share kindly.</h2><p>Respect privacy. Keep sources and context together. A personal mark is a reminder to review, never a claim of authenticity.</p><a href="#stories">Read community Stories →</a></section></aside></div>
    </main><footer><strong>E. / COMMUNITY IN CONTEXT</strong><p>Fictional demo · Original illustrations · No claims about real people</p><a href="#main">Back to top ↑</a></footer></>
}

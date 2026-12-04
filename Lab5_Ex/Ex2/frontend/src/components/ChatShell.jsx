import { useAuth } from '../auth/AuthContext.jsx'
import { useRealtimeRoom } from '../hooks/useRealtimeRoom.js'

function ChatShell() {
  const { user, signOut } = useAuth()
  const roomId = 'general'
  const { messages, status, error } = useRealtimeRoom(roomId, user)
  const displayName = user.displayName || user.email || 'Member'

  return (
    <main className="chat-shell">
      <aside className="room-sidebar" aria-label="Workspace and rooms">
        <a className="wordmark" href="#home" aria-label="Commonroom home">
          <span className="brand-mark" aria-hidden="true">M</span><span>commonroom</span>
        </a>
        <div className="workspace-label"><span className="workspace-avatar">C</span><span>COMMON GROUND</span><span aria-hidden="true">⌄</span></div>
        <div className="sidebar-heading"><span>YOUR ROOMS</span><button type="button" aria-label="Room list">•••</button></div>
        <button className="room-link room-link--active" type="button" aria-current="page">
          <span className="room-hash">#</span><span>general</span><span className={`room-presence room-presence--${status}`} aria-label={status} />
        </button>
        <div className="sidebar-bottom">
          <div className="user-card">
            <span className="user-avatar" aria-hidden="true">{displayName.slice(0, 1).toUpperCase()}</span>
            <span className="user-details"><strong>{displayName}</strong><small>{user.email}</small></span>
            <button type="button" className="signout-button" onClick={signOut} aria-label="Sign out">↗</button>
          </div>
          <p>Kind words travel far.</p>
        </div>
      </aside>

      <section className="conversation" aria-labelledby="room-title">
        <header className="conversation-header">
          <div><p className="eyebrow">ROOM · {roomId.toUpperCase()}</p><h1 id="room-title">General</h1></div>
          <span className={`connection-pill connection-pill--${status}`}><span aria-hidden="true" />{status}</span>
        </header>
        <div className="message-list" aria-live="polite" aria-relevant="additions text">
          {error && <p className="inline-error" role="status">{error}</p>}
          {messages.length === 0 ? (
            <div className="empty-room">
              <span className="empty-mark" aria-hidden="true">✳</span>
              <h2>A little quiet, for now.</h2>
              <p>When you’re ready, start a conversation with the room.</p>
              {status !== 'connected' && <small>Live messages will appear when room access and Pusher are configured.</small>}
            </div>
          ) : messages.map((message) => (
            <article className="message-row" key={message._id}>
              <span className="message-avatar" aria-hidden="true">{message.senderName.slice(0, 1).toUpperCase()}</span>
              <div className="message-content">
                <div className="message-meta"><strong>{message.senderName}</strong><time dateTime={message.createdAt}>{new Date(message.createdAt).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}</time></div>
                <p>{message.text}</p>
              </div>
            </article>
          ))}
        </div>
        <form className="message-composer" onSubmit={(event) => event.preventDefault()}>
          <label className="visually-hidden" htmlFor="message-input">Message general</label>
          <textarea id="message-input" rows="1" placeholder="Write something kind…" disabled aria-describedby="composer-note" />
          <button className="send-button" type="submit" aria-label="Send message" disabled>↑</button>
          <span id="composer-note" className="visually-hidden">Messaging becomes available when you have access to a room.</span>
        </form>
        <p className="conversation-footnote">A good room makes room for everyone.</p>
      </section>
    </main>
  )
}

export default ChatShell

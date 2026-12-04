import { useEffect, useState } from 'react'
import { useAuth } from '../auth/AuthContext.jsx'
import { useRealtimeRoom } from '../hooks/useRealtimeRoom.js'
import { listRooms, postRoomMessage } from '../api/chatApi.js'

function ChatShell() {
  const { user, signOut } = useAuth()
  const [rooms, setRooms] = useState([])
  const [roomId, setRoomId] = useState('')
  const [roomsLoading, setRoomsLoading] = useState(true)
  const [roomError, setRoomError] = useState('')
  const [draft, setDraft] = useState('')
  const [sending, setSending] = useState(false)
  const [sendError, setSendError] = useState('')

  useEffect(() => {
    let active = true
    listRooms(user)
      .then((availableRooms) => {
        if (!active) return
        setRooms(availableRooms)
        setRoomId((current) => current || availableRooms[0]?.roomId || '')
      })
      .catch((error) => { if (active) setRoomError(error.message) })
      .finally(() => { if (active) setRoomsLoading(false) })
    return () => { active = false }
  }, [user])

  const selectedRoom = rooms.find((room) => room.roomId === roomId)
  const { messages, status, error, addMessage } = useRealtimeRoom(roomId, user)
  const displayName = user.displayName || user.email || 'Member'

  async function sendMessage(event) {
    event.preventDefault()
    const text = draft.trim()
    if (!text || !roomId || sending) return
    setSending(true)
    setSendError('')
    try {
      const message = await postRoomMessage(roomId, text, user)
      addMessage(message)
      setDraft('')
    } catch (requestError) {
      setSendError(requestError.message)
    } finally {
      setSending(false)
    }
  }

  return (
    <main className="chat-shell">
      <aside className="room-sidebar" aria-label="Workspace and rooms">
        <a className="wordmark" href="#home" aria-label="Commonroom home">
          <span className="brand-mark" aria-hidden="true">M</span><span>commonroom</span>
        </a>
        <div className="workspace-label"><span className="workspace-avatar" aria-hidden="true">C</span><span>COMMON GROUND</span></div>
        <div className="sidebar-heading"><span>YOUR ROOMS</span></div>
        <nav className="room-list" aria-label="Chat rooms">
          {rooms.map((room) => (
            <button
              className={`room-link${room.roomId === roomId ? ' room-link--active' : ''}`}
              type="button"
              key={room.roomId}
              aria-current={room.roomId === roomId ? 'page' : undefined}
              onClick={() => { setRoomId(room.roomId); setSendError('') }}
            >
              <span className="room-hash" aria-hidden="true">#</span><span>{room.name}</span>
              {room.roomId === roomId && <span className={`room-presence room-presence--${status}`} aria-label={`Live connection ${status}`} />}
            </button>
          ))}
          {roomsLoading && <p className="room-notice" role="status">Loading rooms…</p>}
          {roomError && <p className="room-notice inline-error" role="alert">{roomError}</p>}
          {!roomsLoading && !roomError && rooms.length === 0 && <p className="room-notice">No rooms are assigned to this account.</p>}
        </nav>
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
          <div><p className="eyebrow">ROOM · {roomId ? roomId.toUpperCase() : '—'}</p><h1 id="room-title">{selectedRoom?.name || 'Your rooms'}</h1></div>
          {selectedRoom && <span className={`connection-pill connection-pill--${status}`}><span aria-hidden="true" />{status}</span>}
        </header>
        <div className="message-list" aria-live="polite" aria-relevant="additions text">
          {error && <p className="inline-error" role="status">{error}</p>}
          {sendError && <p className="inline-error" role="alert">{sendError}</p>}
          {selectedRoom && messages.length === 0 ? (
            <div className="empty-room">
              <span className="empty-mark" aria-hidden="true">✳</span>
              <h2>A little quiet, for now.</h2>
              <p>When you’re ready, start a conversation with the room.</p>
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
        <form className="message-composer" onSubmit={sendMessage}>
          <label className="visually-hidden" htmlFor="message-input">Message {selectedRoom?.name || 'room'}</label>
          <textarea id="message-input" rows="1" placeholder={selectedRoom ? 'Write something kind…' : 'Choose an available room'} value={draft} onChange={(event) => setDraft(event.target.value)} disabled={!selectedRoom || sending} maxLength={2000} />
          <button className="send-button" type="submit" aria-label="Send message" disabled={!selectedRoom || !draft.trim() || sending}>{sending ? '…' : '↑'}</button>
        </form>
        <p className="conversation-footnote">A good room makes room for everyone.</p>
      </section>
    </main>
  )
}

export default ChatShell

import { useEffect, useRef, useState } from 'react';
import { useChatDispatch, useChatState } from '../state/ChatContext.jsx';
import { useRealtimeRoom } from '../hooks/useRealtimeRoom.js';
import MessageBubble from './MessageBubble.jsx';
import { useAuthState } from '../state/AuthContext.jsx';

const connectionLabels = {
  initialized: 'Connecting',
  connecting: 'Connecting',
  connected: 'Live',
  unavailable: 'Unavailable',
  failed: 'Unsupported',
  disconnected: 'Disconnected',
  'not-configured': 'Not configured',
  'signed-out': 'Sign in',
};

function RoomHeader({ room, connectionState }) {
  const { drawerOpen } = useChatState();
  const dispatch = useChatDispatch();
  return (
    <header className="chat-header">
      <button
        className="icon-button rooms-toggle"
        type="button"
        aria-label="Toggle room list"
        aria-controls="rooms-drawer"
        aria-expanded={drawerOpen}
        onClick={() => dispatch({ type: 'drawer/toggle' })}
      >
        <span aria-hidden="true">{'\u2630'}</span>
      </button>
      <span className={`header-room-icon ${room.color}`} aria-hidden="true">{room.icon}</span>
      <div className="header-room-copy">
        <h1>{room.name}</h1>
        <p>{room.hashtag}</p>
      </div>
      <div className={`connection-pill connection-${connectionState}`} role="status">
        <span className="connection-indicator" />
        <span>{connectionLabels[connectionState] ?? connectionState}</span>
      </div>
      <button className="icon-button more-button" type="button" aria-label="Room options" title="Room options">•••</button>
    </header>
  );
}

function DateDivider() {
  return <div className="date-divider"><span>Today</span></div>;
}

export default function ChatRoom() {
  const { rooms, activeRoomId } = useChatState();
  const { user } = useAuthState();
  const [draft, setDraft] = useState('');
  const inputRef = useRef(null);
  const messageAreaRef = useRef(null);
  const room = rooms.find((item) => item.id === activeRoomId) ?? rooms[0];
  const realtime = useRealtimeRoom(room.id);
  const latestMessageId = realtime.messages.at(-1)?._id;

  useEffect(() => {
    const area = messageAreaRef.current;
    if (area) area.scrollTop = area.scrollHeight;
  }, [room.id, latestMessageId]);

  useEffect(() => {
    inputRef.current?.focus({ preventScroll: true });
  }, [room.id]);

  async function handleSubmit(event) {
    event.preventDefault();
    if (!user) return;
    const text = draft.trim();
    if (!text) return;
    if (await realtime.sendMessage(text)) setDraft('');
  }

  return (
    <section className="conversation" aria-label={`${room.name} conversation`}>
      <RoomHeader room={room} connectionState={realtime.realtimeStatus} />
      <div className="room-intro">
        <div className={`intro-mark ${room.color}`} aria-hidden="true">{room.icon}</div>
        <p className="eyebrow">WELCOME TO THE ROOM</p>
        <h2>{room.name}</h2>
        <p>{room.description}</p>
        <span className="member-count"><span className="online-dot" /> Community space</span>
      </div>
      <div ref={messageAreaRef} className="message-area" aria-live="polite" aria-relevant="additions text">
        <DateDivider />
        {realtime.messages.map((message) => <MessageBubble key={message._id} message={message} isOwn={message.senderUid === user?.uid} />)}
        {realtime.historyStatus === 'ready' && realtime.messages.length === 0 && (
          <p className="empty-room">No messages yet. Start the conversation.</p>
        )}
      </div>
      <form className="composer" onSubmit={handleSubmit}>
        <label className="sr-only" htmlFor="message-input">Write a message</label>
        <input
          ref={inputRef}
          id="message-input"
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          placeholder={`Message ${room.name}`}
          maxLength={1000}
          autoComplete="off"
        />
        <button className="send-button" type="submit" disabled={!user || !draft.trim() || realtime.isSending} aria-label="Send message">
          <span aria-hidden="true">{'\u2191'}</span>
        </button>
      </form>
      <p className="preview-note">{user ? 'Your messages are saved before live delivery.' : 'Sign in with Google to read and send messages.'}</p>
      {realtime.error && <p className="chat-error" role="alert">{realtime.error}</p>}
    </section>
  );
}

import { useEffect, useRef, useState } from 'react';
import { useChatDispatch, useChatState } from '../state/ChatContext.jsx';
import MessageBubble from './MessageBubble.jsx';

function RoomHeader({ room }) {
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
        <span aria-hidden="true">☰</span>
      </button>
      <span className={`header-room-icon ${room.color}`} aria-hidden="true">{room.icon}</span>
      <div className="header-room-copy">
        <h1>{room.name}</h1>
        <p>{room.hashtag}</p>
      </div>
      <div className="connection-pill" role="status">
        <span className="connection-indicator" />
        <span>Preview mode</span>
      </div>
      <button className="icon-button more-button" type="button" aria-label="Room options" title="Room options">•••</button>
    </header>
  );
}

function DateDivider() {
  return <div className="date-divider"><span>Today</span></div>;
}

export default function ChatRoom() {
  const { rooms, activeRoomId, messagesByRoom } = useChatState();
  const dispatch = useChatDispatch();
  const [draft, setDraft] = useState('');
  const inputRef = useRef(null);
  const room = rooms.find((item) => item.id === activeRoomId) ?? rooms[0];
  const messages = messagesByRoom[room.id] ?? [];

  useEffect(() => {
    inputRef.current?.focus({ preventScroll: true });
  }, [room.id]);

  function handleSubmit(event) {
    event.preventDefault();
    const text = draft.trim();
    if (!text) return;
    dispatch({ type: 'message/send', text });
    setDraft('');
  }

  return (
    <section className="conversation" aria-label={`${room.name} conversation`}>
      <RoomHeader room={room} />
      <div className="room-intro">
        <div className={`intro-mark ${room.color}`} aria-hidden="true">{room.icon}</div>
        <p className="eyebrow">WELCOME TO THE ROOM</p>
        <h2>{room.name}</h2>
        <p>{room.description}</p>
        <span className="member-count"><span className="online-dot" /> Community space</span>
      </div>
      <div className="message-area" aria-live="polite" aria-relevant="additions text">
        <DateDivider />
        {messages.map((message) => <MessageBubble key={message.id} message={message} />)}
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
        <button className="send-button" type="submit" disabled={!draft.trim()} aria-label="Send message">
          <span aria-hidden="true">↑</span>
        </button>
      </form>
      <p className="preview-note">Messages are stored in this local preview only.</p>
    </section>
  );
}

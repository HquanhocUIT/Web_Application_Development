export default function MessageBubble({ message }) {
  return (
    <article className={`message-row ${message.mine ? 'from-me' : ''}`}>
      {!message.mine && <div className={`message-avatar ${message.color}`} aria-hidden="true">{message.initials}</div>}
      <div className="message-content">
        {!message.mine && <span className="message-author">{message.author}</span>}
        <p className="message-bubble">{message.text}</p>
        <time className="message-time">{message.time}</time>
      </div>
      {message.mine && <div className={`message-avatar ${message.color}`} aria-hidden="true">{message.initials}</div>}
    </article>
  );
}

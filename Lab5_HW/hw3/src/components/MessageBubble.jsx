export default function MessageBubble({ message, isOwn = false }) {
  const createdAt = new Date(message.createdAt);
  const sender = message.senderName ?? 'Community member';
  return (
    <article className={`message-row${isOwn ? ' from-me' : ''}`}>
      <div className="message-avatar peach" aria-hidden="true">{sender.slice(0, 2).toUpperCase()}</div>
      <div className="message-content">
        <span className="message-author">{sender}</span>
        <p className="message-bubble">{message.text}</p>
        <time className="message-time" dateTime={createdAt.toISOString()}>
          {new Intl.DateTimeFormat('en', { hour: 'numeric', minute: '2-digit' }).format(createdAt)}
        </time>
      </div>
    </article>
  );
}

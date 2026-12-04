function EvidenceCard({ clip, position }) {
  return (
    <li className="evidence-list-item">
      <article className="evidence-card">
        <div className={`evidence-visual evidence-visual--${clip.mood}`} aria-hidden="true">
          <span className="visual-index">{String(position).padStart(2, '0')}</span>
          <span className="visual-mark" />
        </div>
        <div className="evidence-card__body">
          <div className="evidence-card__meta">
            <span className="category-label">{clip.category}</span>
            {clip.isSaved && <span className="saved-mark">Saved</span>}
          </div>
          <h3>{clip.title}</h3>
          <p>{clip.source}</p>
        </div>
      </article>
    </li>
  )
}

export default EvidenceCard

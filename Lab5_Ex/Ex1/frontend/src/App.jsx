const PREVIEW_REELS = [
  {
    id: 'slow-morning',
    creator: 'Mira Chen',
    handle: '@mirasees',
    title: 'A slower kind of morning',
    category: 'SLOW LIVING',
    endorsements: 1284,
    accent: 'coral',
  },
  {
    id: 'blue-hour',
    creator: 'Theo Park',
    handle: '@theopark',
    title: 'Blue hour, just before the city wakes',
    category: 'CITY NOTES',
    endorsements: 936,
    accent: 'blue',
  },
  {
    id: 'wild-light',
    creator: 'Nia Sol',
    handle: '@nias.collection',
    title: 'Chasing the last light of summer',
    category: 'OUTSIDE',
    endorsements: 2107,
    accent: 'lime',
  },
]

function App() {
  return (
    <main className="reels-app">
      <header className="site-header">
        <a className="brand" href="#top" aria-label="Loop home">
          <span className="brand-mark" aria-hidden="true">L</span>
          <span>loop<span className="brand-period">.</span></span>
        </a>
        <span className="header-caption">A little more in motion</span>
        <span className="connection-status">
          <span className="status-dot" aria-hidden="true" />
          Curated reels
        </span>
      </header>

      <div className="reels-layout" id="top">
        <aside className="intro-panel" aria-labelledby="page-title">
          <p className="eyebrow">THE DAILY SCROLL</p>
          <h1 id="page-title">Small moments.<br />Big feeling.</h1>
          <p className="intro-copy">
            Short films, thoughtful finds, and details worth staying for.
          </p>
          <div className="scroll-hint">
            <span className="scroll-hint__icon" aria-hidden="true">↓</span>
            <span>Scroll to explore</span>
          </div>
          <p className="issue-label">VOL. 01 <span>—</span> OPEN EDITION</p>
        </aside>

        <section className="reel-feed" aria-label="Vertical reels" tabIndex={0}>
          {PREVIEW_REELS.map((reel, index) => (
            <article
              className={`reel-card reel-card--${reel.accent}`}
              key={reel.id}
              aria-label={`Reel ${index + 1}: ${reel.title}`}
            >
              <video
                className="reel-video"
                src="https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4"
                muted
                loop
                playsInline
                preload="none"
                aria-label={`${reel.title}, video by ${reel.creator}`}
              />
              <div className="reel-shade" aria-hidden="true" />
              <div className="reel-topline">
                <span className="reel-index">0{index + 1} / 0{PREVIEW_REELS.length}</span>
                <span className="reel-category">{reel.category}</span>
              </div>
              <div className="reel-caption">
                <div className="creator-line">
                  <span className="creator-avatar" aria-hidden="true">
                    {reel.creator.split(' ').map((part) => part[0]).join('')}
                  </span>
                  <span className="creator-name">{reel.creator}</span>
                  <span className="creator-handle">{reel.handle}</span>
                </div>
                <h2>{reel.title}</h2>
                <p className="reel-description">
                  A frame from the in-between. Take a breath and stay a while.
                </p>
                <span className="endorsement-preview">
                  <span aria-hidden="true">✳</span> {reel.endorsements.toLocaleString()} appreciations
                </span>
              </div>
              <span className="reel-decoration" aria-hidden="true">L</span>
            </article>
          ))}
        </section>

        <aside className="side-note" aria-label="About this collection">
          <span className="side-note__line" aria-hidden="true" />
          <p>Made for the<br />in-between.</p>
          <span className="side-note__count">01 — 03</span>
        </aside>
      </div>
    </main>
  )
}

export default App

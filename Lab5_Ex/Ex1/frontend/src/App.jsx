import ReelCard from './components/ReelCard.jsx'

const PREVIEW_REELS = [
  {
    id: 'slow-morning',
    creator: 'Mira Chen',
    handle: '@mirasees',
    title: 'A slower kind of morning',
    category: 'SLOW LIVING',
    endorsements: 1284,
    accent: 'coral',
    videoUrl: 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4',
  },
  {
    id: 'blue-hour',
    creator: 'Theo Park',
    handle: '@theopark',
    title: 'Blue hour, just before the city wakes',
    category: 'CITY NOTES',
    endorsements: 936,
    accent: 'blue',
    videoUrl: 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4',
  },
  {
    id: 'wild-light',
    creator: 'Nia Sol',
    handle: '@nias.collection',
    title: 'Chasing the last light of summer',
    category: 'OUTSIDE',
    endorsements: 2107,
    accent: 'lime',
    videoUrl: 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4',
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
        <div className="header-caption marquee" aria-hidden="true">
          <div className="marquee-track">
            <span>COLLECT A LITTLE JOY <b>✳</b> SHORT FILMS FOR THE IN-BETWEEN <b>✳</b> FIND A NEW PERSPECTIVE <b>✳</b></span>
            <span>COLLECT A LITTLE JOY <b>✳</b> SHORT FILMS FOR THE IN-BETWEEN <b>✳</b> FIND A NEW PERSPECTIVE <b>✳</b></span>
          </div>
        </div>
        <p className="visually-hidden">Short films, thoughtful finds, and details worth staying for.</p>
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
            <ReelCard
              key={reel._id ?? reel.id}
              reel={reel}
              index={index}
              total={PREVIEW_REELS.length}
            />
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

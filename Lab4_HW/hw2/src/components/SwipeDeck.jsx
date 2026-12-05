const profiles = [
  {
    id: 'maya',
    name: 'Maya',
    age: 27,
    location: 'Brooklyn, NY',
    bio: 'Collecting little bookstores, big sunsets, and recipes worth sharing.',
    interests: ['Film photography', 'Hiking', 'Good coffee'],
    image:
      'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=960&q=82',
    alt: 'Maya smiling outdoors in warm afternoon light',
  },
  {
    id: 'leo',
    name: 'Leo',
    age: 29,
    location: 'Queens, NY',
    bio: 'Weekend climber, weekday designer. Always down to find the best dumplings.',
    interests: ['Climbing', 'Design', 'Food'],
    image:
      'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=960&q=82',
    alt: 'Leo smiling for a portrait',
  },
  {
    id: 'amara',
    name: 'Amara',
    age: 26,
    location: 'Manhattan, NY',
    bio: 'Plant parent and live-music regular. Tell me what you are reading.',
    interests: ['Live music', 'Plants', 'Reading'],
    image:
      'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=960&q=82',
    alt: 'Amara smiling in a bright portrait',
  },
];

function SparkleIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path d="M12 2.8 14 9l6.2 2-6.2 2-2 6.2-2-6.2-6.2-2L10 9l2-6.2Z" />
      <path d="m19 16 .9 2.1L22 19l-2.1.9L19 22l-.9-2.1L16 19l2.1-.9L19 16Z" />
    </svg>
  );
}

function HeartIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path d="M20.8 8.8c0 5.3-8.8 11-8.8 11s-8.8-5.7-8.8-11a4.6 4.6 0 0 1 8.8-1.9 4.6 4.6 0 0 1 8.8 1.9Z" />
    </svg>
  );
}

function PassIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path d="m6 6 12 12M18 6 6 18" />
    </svg>
  );
}

function UndoIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path d="M9 14 4 9l5-5M4 9h9a7 7 0 0 1 0 14h-2" />
    </svg>
  );
}

function Scoreboard() {
  const scores = [
    { label: 'Liked', value: '00', tone: 'rose' },
    { label: 'Passed', value: '00', tone: 'slate' },
    { label: 'Super likes', value: '00', tone: 'gold' },
  ];

  return (
    <section className="scoreboard" aria-labelledby="scoreboard-title">
      <div className="section-heading">
        <div>
          <p className="eyebrow">A little recap</p>
          <h2 id="scoreboard-title">Your session</h2>
        </div>
        <span className="deck-count">03 profiles</span>
      </div>
      <dl className="score-list">
        {scores.map(({ label, value, tone }) => (
          <div className="score-row" key={label}>
            <dt><span className={`score-dot ${tone}`} aria-hidden="true" />{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      <p className="score-note">Take your time. Good connections are worth a moment.</p>
    </section>
  );
}

function SwipeDeck() {
  const profile = profiles[0];

  return (
    <main className="app-shell">
      <header className="topbar">
        <a className="brand" href="/" aria-label="Kindred home">
          <span className="brand-mark" aria-hidden="true">k.</span>
          <span>kindred</span>
        </a>
        <p className="topbar-note">A good thing starts with hello.</p>
        <button className="profile-button" type="button" aria-label="Your profile">
          <span aria-hidden="true">J</span>
        </button>
      </header>

      <div className="page-content">
        <section className="intro" aria-labelledby="page-title">
          <div>
            <p className="eyebrow"><span className="live-dot" aria-hidden="true" /> YOUR DAILY DISCOVER</p>
            <h1 id="page-title">Meet someone<br /><em>new.</em></h1>
          </div>
          <p className="intro-copy">A few thoughtful profiles, picked for you. Follow your curiosity.</p>
        </section>

        <div className="deck-layout">
          <section className="discover-column" aria-label="Profile card deck">
            <div className="deck-toolbar">
              <span>Today’s picks</span>
              <span><span className="deck-index">01</span> / 03</span>
            </div>

            <div className="card-stack">
              <div className="card-shadow card-shadow-back" aria-hidden="true" />
              <div className="card-shadow card-shadow-front" aria-hidden="true" />
              <article className="profile-card" aria-label={`${profile.name}, ${profile.age}`}>
                <img
                  className="profile-image"
                  src={profile.image}
                  alt={profile.alt}
                  width="960"
                  height="1200"
                  fetchPriority="high"
                />
                <div className="photo-wash" aria-hidden="true" />
                <span className="match-badge"><span aria-hidden="true">✦</span> Suggested for you</span>
                <div className="profile-details">
                  <p className="profile-location"><span aria-hidden="true">⌖</span> {profile.location}</p>
                  <h2>{profile.name}<span>, {profile.age}</span></h2>
                  <p className="profile-bio">{profile.bio}</p>
                  <ul className="interest-list" aria-label={`${profile.name}'s interests`}>
                    {profile.interests.map((interest) => <li key={interest}>{interest}</li>)}
                  </ul>
                </div>
              </article>
            </div>

            <div className="action-area" aria-label="Profile actions">
              <button className="action-button undo-button" type="button" disabled aria-label="Undo last choice">
                <UndoIcon />
                <span>Undo</span>
              </button>
              <button className="action-button pass-button" type="button" aria-label={`Pass on ${profile.name}`}>
                <PassIcon />
                <span>Pass</span>
              </button>
              <button className="action-button super-button" type="button" aria-label={`Super like ${profile.name}`}>
                <SparkleIcon />
                <span>Super like</span>
              </button>
              <button className="action-button like-button" type="button" aria-label={`Like ${profile.name}`}>
                <HeartIcon />
                <span>Like</span>
              </button>
            </div>
            <p className="keyboard-hint"><span aria-hidden="true">↔</span> Your next connection is one good choice away</p>
          </section>

          <aside className="sidebar" aria-label="Deck information">
            <Scoreboard />
            <section className="swipe-tip" aria-labelledby="swipe-tip-title">
              <div className="tip-icon"><SparkleIcon /></div>
              <div>
                <h2 id="swipe-tip-title">Stand out a little</h2>
                <p>Swipe up to send a super like and let someone know they caught your eye.</p>
              </div>
              <button className="swipe-up-button" type="button" aria-label={`Swipe up to super like ${profile.name}`}>
                <span aria-hidden="true">↑</span>
                <span>Swipe up</span>
              </button>
            </section>
            <p className="privacy-note"><span aria-hidden="true">♡</span> Your choices are always yours.</p>
          </aside>
        </div>
      </div>
    </main>
  );
}

export default SwipeDeck;

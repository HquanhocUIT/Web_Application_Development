import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { actionForKey, actionForSwipe, addDecision, deriveSummary, undoDecision } from '../swipeLogic.js';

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

function Scoreboard({ summary, remaining }) {
  const scores = [
    { label: 'Likes', value: summary.likes, tone: 'rose' },
    { label: 'Dislikes', value: summary.dislikes, tone: 'slate' },
    { label: 'Swipe ups', value: summary.swipeUps, tone: 'gold' },
  ];

  return (
    <section className="scoreboard" aria-labelledby="scoreboard-title">
      <div className="section-heading">
        <div>
          <p className="eyebrow">A little recap</p>
          <h2 id="scoreboard-title">Your score</h2>
        </div>
        <span className="score-total" aria-label={`${summary.score} points`}>
          {summary.score} <span>pts</span>
        </span>
      </div>
      <dl className="score-list">
        {scores.map(({ label, value, tone }) => (
          <div className="score-row" key={label}>
            <dt><span className={`score-dot ${tone}`} aria-hidden="true" />{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      <p className="score-note" aria-live="polite">
        {remaining > 0
          ? `${remaining} ${remaining === 1 ? 'profile' : 'profiles'} left in today’s deck.`
          : 'You’ve reached the end of today’s deck.'}
      </p>
    </section>
  );
}

function SwipeDeck() {
  const [history, setHistory] = useState([]);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const pointerStart = useRef(null);
  const profile = profiles[history.length] ?? null;
  const remaining = profiles.length - history.length;
  const summary = useMemo(() => deriveSummary(history), [history]);

  const decide = useCallback((action) => {
    setHistory((previous) => addDecision(previous, action, profiles));
    setDragOffset({ x: 0, y: 0 });
  }, []);

  const undo = useCallback(() => {
    setHistory(undoDecision);
    setDragOffset({ x: 0, y: 0 });
  }, []);

  useEffect(() => {
    function handleKeyDown(event) {
      const target = event.target;
      const isEditable = target instanceof HTMLElement
        && (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName));
      if (isEditable || event.altKey || event.ctrlKey || event.metaKey) return;

      const action = actionForKey(event.key);

      if (action) {
        event.preventDefault();
        if (!event.repeat) decide(action);
      } else if (event.key === 'Backspace') {
        event.preventDefault();
        if (!event.repeat) undo();
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [decide, undo]);

  function handlePointerDown(event) {
    if (event.button !== 0 && event.pointerType !== 'touch') return;

    pointerStart.current = {
      pointerId: event.pointerId,
      x: event.clientX,
      y: event.clientY,
    };
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function handlePointerMove(event) {
    if (pointerStart.current?.pointerId !== event.pointerId) return;

    setDragOffset({
      x: event.clientX - pointerStart.current.x,
      y: event.clientY - pointerStart.current.y,
    });
  }

  function handlePointerUp(event) {
    const start = pointerStart.current;
    if (!start || start.pointerId !== event.pointerId) return;

    pointerStart.current = null;
    const deltaX = event.clientX - start.x;
    const deltaY = event.clientY - start.y;

    const action = actionForSwipe(deltaX, deltaY);
    if (action) decide(action);
    else setDragOffset({ x: 0, y: 0 });
  }

  function handlePointerCancel(event) {
    if (pointerStart.current?.pointerId !== event.pointerId) return;
    pointerStart.current = null;
    setDragOffset({ x: 0, y: 0 });
  }

  const cardTransform = `translate(${dragOffset.x}px, ${dragOffset.y}px) rotate(${dragOffset.x * 0.035}deg)`;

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
              <span>
                <span className="deck-index">{profile ? String(history.length + 1).padStart(2, '0') : '—'}</span>
                {' / '}{String(profiles.length).padStart(2, '0')}
              </span>
            </div>

            <div className="card-stack">
              <div className="card-shadow card-shadow-back" aria-hidden="true" />
              <div className="card-shadow card-shadow-front" aria-hidden="true" />
              {profile ? (
                <article
                  className="profile-card"
                  aria-label={`${profile.name}, ${profile.age}`}
                  onPointerDown={handlePointerDown}
                  onPointerMove={handlePointerMove}
                  onPointerUp={handlePointerUp}
                  onPointerCancel={handlePointerCancel}
                  style={{
                    transform: cardTransform,
                    transition: pointerStart.current ? 'none' : undefined,
                  }}
                >
                  <img
                    className="profile-image"
                    src={profile.image}
                    alt={profile.alt}
                    width="960"
                    height="1200"
                    fetchPriority={history.length === 0 ? 'high' : 'auto'}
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
              ) : (
                <section className="empty-deck" aria-labelledby="empty-deck-title">
                  <span className="empty-deck-icon" aria-hidden="true">✦</span>
                  <h2 id="empty-deck-title">You’re all caught up.</h2>
                  <p>That’s everyone for today. You can undo your last choice any time.</p>
                </section>
              )}
            </div>

            <p className="sr-only" aria-live="polite" aria-atomic="true">
              {profile
                ? `Profile ${history.length + 1} of ${profiles.length}: ${profile.name}, age ${profile.age}.`
                : 'You have reached the end of the profile deck.'}
            </p>

            <div className="action-area" aria-label="Profile actions">
              <button className="action-button undo-button" type="button" disabled={history.length === 0} onClick={undo} aria-label="Undo last choice">
                <UndoIcon />
                <span>Undo</span>
              </button>
              <button className="action-button pass-button" type="button" disabled={!profile} onClick={() => decide('DISLIKE')} aria-label={profile ? `Dislike ${profile.name}` : 'Dislike unavailable'}>
                <PassIcon />
                <span>Dislike</span>
              </button>
              <button className="action-button super-button" type="button" disabled={!profile} onClick={() => decide('SWIPE_UP')} aria-label={profile ? `Swipe up to super like ${profile.name}` : 'Swipe up unavailable'}>
                <SparkleIcon />
                <span>Swipe Up</span>
              </button>
              <button className="action-button like-button" type="button" disabled={!profile} onClick={() => decide('LIKE')} aria-label={profile ? `Like ${profile.name}` : 'Like unavailable'}>
                <HeartIcon />
                <span>Like</span>
              </button>
            </div>
            <p className="keyboard-hint"><span aria-hidden="true">↔</span> ← Dislike · → Like · ↑ Swipe Up · Backspace Undo</p>
          </section>

          <aside className="sidebar" aria-label="Deck information">
            <Scoreboard summary={summary} remaining={remaining} />
            <section className="swipe-tip" aria-labelledby="swipe-tip-title">
              <div className="tip-icon"><SparkleIcon /></div>
              <div>
                <h2 id="swipe-tip-title">Stand out a little</h2>
                <p>Swipe up to send a super like and let someone know they caught your eye.</p>
              </div>
              <button className="swipe-up-button" type="button" disabled={!profile} onClick={() => decide('SWIPE_UP')} aria-label={profile ? `Swipe up to super like ${profile.name}` : 'Swipe up unavailable'}>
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

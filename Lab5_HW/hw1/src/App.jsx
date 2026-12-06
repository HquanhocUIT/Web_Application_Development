import { Icon } from './components/Icon.jsx';

import { EvidenceGrid } from './components/EvidenceGrid.jsx';
import { ReelCard } from './components/ReelCard.jsx';
import { RecoilTelemetryHud } from './components/RecoilTelemetryHud.jsx';
import { useEvidenceReels } from './hooks/useEvidenceReels.js';

const sampleVideo = 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4';

function Sidebar() {
  return (
    <aside className="sidebar" aria-label="Main navigation">
      <a className="brand-mark" href="#feed" aria-label="Vanta home"><span>V</span></a>
      <nav className="side-nav" aria-label="Primary">
        <a className="nav-item active" href="#feed" aria-label="Home"><Icon name="home" size={19} /><span>Home</span></a>
        <a className="nav-item" href="#evidence" aria-label="Explore"><Icon name="search" size={19} /><span>Explore</span></a>
        <a className="nav-item" href="#feed" aria-label="Reels"><Icon name="radio" size={19} /><span>Reels</span></a>
        <a className="nav-item" href="#evidence" aria-label="Saved"><Icon name="bookmark" size={19} /><span>Saved</span></a>
      </nav>
      <button className="avatar-button" aria-label="Open profile menu for NX">NX</button>
    </aside>
  );
}

function Header() {
  return (
    <header className="topbar">
      <div className="wordmark"><span className="wordmark-icon"><Icon name="swords" size={17} /></span><span>VANTA<span className="wordmark-period">.</span></span></div>
      <div className="topbar-center"><span className="eyebrow">REPLAY LAB</span><span className="topbar-divider" /><span>Competitive moments, decoded.</span></div>
      <div className="topbar-actions"><span className="live-pill"><i /> SIMULATION</span><button aria-label="Help" className="icon-button"><Icon name="circleHelp" size={17} /></button><button aria-label="Settings" className="icon-button"><Icon name="settings" size={17} /></button></div>
    </header>
  );
}

function FeedView({ videoSrc, telemetry }) {
  return (
    <section className="feed-shell" id="feed" aria-label="Vertical esports replay feed">
      <div className="feed-label"><span className="feed-label-dot" /> FOR YOU <span className="feed-label-line" /> <span className="muted">01 / 01</span></div>
      <div className="reel-feed">
        <ReelCard videoSrc={videoSrc || sampleVideo} telemetry={telemetry} />
      </div>
    </section>
  );
}

function MatchPanel() {
  return (
    <section className="match-panel panel">
      <div className="panel-heading"><div><span className="section-kicker">SESSION CONTEXT</span><h2>Scrim room <Icon name="chevronDown" size={14} /></h2></div><span className="context-status"><i /> SIMULATED</span></div>
      <div className="matchup">
        <div className="team team-left"><span className="team-emblem ember">N</span><span><b>Northstar</b><small>BLUE SIDE</small></span></div>
        <span className="versus">VS</span>
        <div className="team team-right"><span><b>Solaris</b><small>RED SIDE</small></span><span className="team-emblem violet">S</span></div>
      </div>
      <div className="match-meta"><div><span>EVENT</span><b>Vanta Open · Demo</b></div><div><span>STAGE</span><b>Quarterfinal · Map 2</b></div><div><span>ROUND</span><b>Practice Round 08</b></div></div>
      <div className="simulation-note"><Icon name="shield" size={14} /><span>Fictional teams and match details for interface demonstration.</span></div>
    </section>
  );
}

function PlayerPanel() {
  return (
    <section className="player-panel panel">
      <div className="player-heading"><div className="player-avatar">NX</div><div className="player-name"><strong>NovaX</strong><span><span className="role-dot" /> Entry fragger <span className="tiny-separator">·</span> Northstar</span></div><button className="follow-button">Follow <span>+</span></button></div>
      <div className="player-stats"><div><span>ROUND K/D</span><b>14 <small>/</small> 6</b></div><div><span>HS RATE</span><b>68<small>%</small></b></div><div><span>IMPACT</span><b className="positive">+24<small>%</small></b></div></div>
      <div className="player-disclaimer">Illustrative profile and match statistics — simulated.</div>
    </section>
  );
}

function TimelinePanel() {
  return (
    <section className="timeline-panel panel">
      <div className="panel-heading"><div><span className="section-kicker">ROUND TIMELINE</span><h2>Key moments <span className="time-zone">(SIM)</span></h2></div><button className="text-button">View all <Icon name="arrowUpRight" size={14} /></button></div>
      <div className="timeline-track" role="img" aria-label="Round timeline, demo markers at 18 seconds, 42 seconds, and 1 minute 6 seconds">
        <div className="timeline-progress" /><span className="timeline-marker marker-one"><i /></span><span className="timeline-marker marker-two"><i /></span><span className="timeline-marker marker-three"><i /></span><span className="timeline-cursor" />
      </div>
      <div className="timeline-labels"><span>00:00</span><span>00:18 · Setup</span><span>00:42 · Contact</span><span>01:06 · Reset</span><span>01:28</span></div>
      <div className="event-list"><div><span className="event-time">00:18</span><span className="event-icon"><Icon name="crosshair" size={13} /></span><span className="event-copy"><b>Angle established</b><small>North lane · Demo event</small></span><Icon name="arrowDownRight" size={14} className="event-trend" /></div><div><span className="event-time">00:42</span><span className="event-icon purple"><Icon name="zap" size={13} /></span><span className="event-copy"><b>Contact window</b><small>Central site · Demo event</small></span><Icon name="arrowUpRight" size={14} className="event-trend up" /></div></div>
    </section>
  );
}

function EndorsementCard({ reel, pending, error, onEndorse }) {
  return (
    <section className="endorsement panel">
      <div className="endorse-copy"><span className="endorse-spark"><Icon name="flame" size={17} /></span><div><b>Good read?</b><span>Endorse this moment</span></div></div>
      <button className="endorse-button" type="button" onClick={() => onEndorse(reel?._id)} disabled={!reel || pending}>
        <Icon name="heart" size={15} /> {pending ? 'Saving…' : 'Endorse'} <span className="endorse-count">{reel?.endorseCount ?? '—'}</span>
      </button>
      {error && <p className="filter-status" role="alert">{error}</p>}
    </section>
  );
}

function App() {
  const evidence = useEvidenceReels();
  const selectedReel = evidence.reels[0];

  return (
    <div className="app-frame">
      <Sidebar />
      <div className="app-main">
        <Header />
        <main className="workspace">
          <div className="left-column"><FeedView videoSrc={selectedReel?.video?.url} telemetry={selectedReel?.telemetry} /></div>
          <div className="right-column">
            <div className="insight-heading"><div><span className="section-kicker">MATCH INTELLIGENCE</span><h1>Moment breakdown<span>.</span></h1></div><button className="filter-button"><Icon name="activity" size={14} /> All signals <Icon name="chevronDown" size={13} /></button></div>
            <MatchPanel />
            <PlayerPanel />
            <RecoilTelemetryHud telemetry={selectedReel?.telemetry} />
            <EvidenceGrid evidence={evidence.filteredReels} playerFilter={evidence.playerFilter} stageFilter={evidence.stageFilter} setPlayerFilter={evidence.setPlayerFilter} setStageFilter={evidence.setStageFilter} loading={evidence.loading} error={evidence.loadError} retry={evidence.retry} />
            <TimelinePanel />
            <EndorsementCard reel={selectedReel} pending={evidence.endorsePending} error={evidence.endorseError} onEndorse={evidence.endorse} />
            <div className="footer-note"><Icon name="volume" size={12} /><span>Demo interface · CC0 sample footage · no real match data</span></div>
          </div>
        </main>
      </div>
      <div className="bottom-marquee" aria-label="Demo metrics are simulated"><span className="marquee-content">✳ TRAINING SIGNAL / SIMULATED TELEMETRY / REPLAY LAB / TRAINING SIGNAL / SIMULATED TELEMETRY / REPLAY LAB /&nbsp;</span><span className="marquee-content" aria-hidden="true">✳ TRAINING SIGNAL / SIMULATED TELEMETRY / REPLAY LAB / TRAINING SIGNAL / SIMULATED TELEMETRY / REPLAY LAB /&nbsp;</span></div>
    </div>
  );
}

export default App;

import { useState, type ReactNode } from 'react'
import { z } from 'zod'
import type { FeedState } from '../application/feed'
import type { Snapshot } from '../domain/contracts'
import { consecutiveLosses, outcome, recentResults } from '../domain/streak'
import { summarizeStandings } from '../domain/standings'
import { matchDate, signed, sourceDate } from './format'
import { Icon } from './Icon'

const filterSchema = z.enum(['recent', 'all'])
const outcomeLabel = { W: 'Won', D: 'Drew', L: 'Lost' }

function ResultList({ data }: { data: Snapshot }) {
  const [filter, setFilter] = useState<z.infer<typeof filterSchema>>('recent')
  const results = recentResults(data, filter === 'all' ? 2000 : 5)
  return <section className="panel results-panel" id="results" aria-labelledby="results-title">
    <div className="panel-heading"><div><p className="eyebrow">THE FORM BOOK</p><h2 id="results-title">Recent results</h2></div><Icon name="ball" /></div>
    <div className="result-toolbar"><p>Latest completed league matches</p><div className="segmented" role="group" aria-label="Results to display">
      {(['recent', 'all'] as const).map((value) => <button key={value} type="button" aria-pressed={filter === value} onClick={() => setFilter(filterSchema.parse(value))}>{value === 'recent' ? 'Last 5' : 'All'}</button>)}
    </div></div>
    {results.length ? <ol className="result-list">{results.map((match) => {
      const result = outcome(match, data.team.id)
      return <li key={match.id} className="result-row">
        <div className="match-date"><time dateTime={match.kickoff}>{matchDate(match.kickoff)}</time><span>Full time</span></div>
        <div className="match-teams"><p>{match.home.name} <span className="sr-only">{match.score?.home}</span></p><p>{match.away.name} <span className="sr-only">{match.score?.away}</span></p></div>
        <div className="match-scores" aria-hidden="true"><span>{match.score?.home}</span><span>{match.score?.away}</span></div>
        {result && <span className={`result-badge result-${result}`}>{outcomeLabel[result]}</span>}
      </li>
    })}</ol> : <p className="empty-state">No completed matches yet. A new season starts here.</p>}
    <p className="panel-note">{data.historyComplete ? 'Season history complete.' : 'Partial history; the streak may be a lower bound.'} Postponed and unfinished fixtures do not count.</p>
  </section>
}

function LeagueStandings({ data }: { data: Snapshot }) {
  const standings = summarizeStandings(data)
  return <section className="panel league-panel" id="standings" aria-labelledby="standings-title">
    <div className="panel-heading"><div><p className="eyebrow">THE BIGGER PICTURE</p><h2 id="standings-title">League standings</h2></div><span className="league-mark" aria-hidden="true">HL</span></div>
    <p className="table-context">{data.leagueName} <span aria-hidden="true">/</span> {data.season}</p>
    {standings.table && standings.table.rows.length ? <>
      <div className="table-scroll" role="region" aria-label="Scrollable official league standings" tabIndex={0}>
        <table><caption className="sr-only">Official position order, {standings.table.label}. {data.mode === 'demo' ? 'Fictional demo.' : data.source}</caption>
          <thead><tr><th scope="col"><abbr title="Position">Pos</abbr></th><th scope="col">Club</th><th scope="col"><abbr title="Played">P</abbr></th><th scope="col"><abbr title="Won">W</abbr></th><th scope="col"><abbr title="Drawn">D</abbr></th><th scope="col"><abbr title="Lost">L</abbr></th><th scope="col"><abbr title="Goal difference">GD</abbr></th><th scope="col"><abbr title="Points">Pts</abbr></th></tr></thead>
          <tbody>{standings.table.rows.map((row) => <tr key={row.team.id} className={row.team.id === data.team.id ? 'tracked-row' : ''}>
            <td>{row.position}</td><th scope="row"><span className="club-dot" aria-hidden="true">{row.team.shortName.slice(0, 1)}</span>{row.team.name}{row.team.id === data.team.id && <span className="sr-only"> (tracked club)</span>}</th>
            <td>{row.played}</td><td>{row.won}</td><td>{row.drawn}</td><td>{row.lost}</td><td>{signed(row.goalsFor - row.goalsAgainst)}</td><td><strong>{row.points}</strong></td>
          </tr>)}</tbody>
        </table>
      </div>
      <div className="table-legend"><span><i aria-hidden="true" />Tracked club</span><span>{standings.table.complete ? standings.table.label : 'Partial table'}</span></div>
      <p className="panel-note">Official table as of <time dateTime={standings.table.asOf}>{sourceDate(standings.table.asOf)}</time>. Points ties retain official order.</p>
    </> : <p className="empty-state">League standings are not available yet.</p>}
  </section>
}

function Overview({ data }: { data: Snapshot }) {
  const streak = consecutiveLosses(data)
  const standings = summarizeStandings(data)
  const latest = recentResults(data, 1)[0]
  const delta = standings.delta
  return <section className="overview-grid" aria-label="Season overview">
    <article className="streak-card" aria-labelledby="streak-title">
      <div className="pitch-art" aria-hidden="true"><div /><span /></div>
      <p className="eyebrow" id="streak-title"><span className="live-dot" />Current losing streak</p>
      <div className="streak-value"><strong className={streak.count >= 100 ? 'long-count' : undefined} data-testid="streak-count">{streak.certainty === 'unknown' ? '—' : `${streak.certainty === 'lower-bound' ? '≥' : ''}${streak.count}`}</strong><span>consecutive<br />league {streak.count === 1 ? 'defeat' : 'defeats'}</span></div>
      <p className="streak-message">{streak.certainty === 'unknown' ? 'Waiting for enough match history.' : streak.count === 0 ? 'A fresh start. Make it count.' : 'Through the highs. And the other bits.'}</p>
      <div className="streak-footer"><span>{latest ? <>Last final · {latest.home.shortName} {latest.score?.home}–{latest.score?.away} {latest.away.shortName}</> : 'No completed league matches'}</span><span className="ball-mark"><Icon name="ball" /></span></div>
      {streak.certainty === 'lower-bound' && <p className="lower-bound">At least {streak.count}: earlier results are unavailable.</p>}
    </article>
    <article className="metric-card" aria-labelledby="position-title"><p className="eyebrow" id="position-title">League position</p>
      <div className="metric-value"><strong>{standings.position ?? '—'}</strong><span> / {standings.table?.complete ? standings.table.rows.length : '—'}</span></div>
      <p className="metric-description">{standings.isSecondBottom === true ? 'Second from bottom' : standings.position ? 'Current official position' : 'Position unavailable'}</p>
      <div className="position-track" aria-hidden="true">{standings.table?.rows.map((row) => <i key={row.team.id} className={row.team.id === data.team.id ? 'is-current' : ''} />)}</div>
      <p className="metric-detail">{standings.secondBottom ? `Second-bottom: ${standings.secondBottom.team.name} · ${standings.secondBottom.position}` : 'Second-bottom unavailable'}</p>
    </article>
    <article className="metric-card delta-card" aria-labelledby="delta-title"><p className="eyebrow" id="delta-title">Position change</p>
      <div className={`metric-value ${delta !== null && delta < 0 ? 'negative' : 'positive'}`}><strong>{delta === null ? '—' : signed(delta)}</strong>{delta !== null && <span className="direction-symbol" aria-hidden="true">{delta < 0 ? '↘' : delta > 0 ? '↗' : '→'}</span>}</div>
      <p className="metric-description">{delta === null ? 'Reference unavailable' : delta === 0 ? 'Holding our position' : `${delta > 0 ? 'Up' : 'Down'} ${Math.abs(delta)} ${Math.abs(delta) === 1 ? 'place' : 'places'}`}</p>
      <p className="metric-detail">{standings.referenceLabel ? `Compared with ${standings.referenceLabel.toLowerCase()}. Positive means improvement.` : 'Requires a compatible earlier official table.'}</p>
    </article>
  </section>
}

export function Dashboard({ state, onRefresh, refreshMs, mode, children }: {
  state: FeedState; onRefresh(): void; refreshMs: number; mode: 'demo' | 'live'; children?: ReactNode
}) {
  const data = state.data
  return <>
    <a href="#main" className="skip-link">Skip to matchday</a>
    <header className="site-header"><a className="brand" href="#main"><span className="crest" aria-hidden="true">MD<span>FC</span></span><span>THE MATCHDAY<span>Man Dan Football Club</span></span></a>
      <nav aria-label="Main navigation"><a href="#main" aria-current="page">Overview</a><a href="#results">Results</a><a href="#standings">Standings</a>{children && <a href="#stories">Stories</a>}</nav>
      <span className={`mode-pill ${mode}`}><i aria-hidden="true" />{mode === 'demo' ? 'Fictional demo' : 'Live mode'}</span>
    </header>
    <main id="main" tabIndex={-1}>
      <div className="masthead"><div><p className="eyebrow">FOR THE CLUB. FOR THE LONG RUN.</p><h1>{data?.team.name ?? 'Man Dan FC'}<span className="title-dot" aria-hidden="true">.</span></h1><p className="masthead-copy">Every result. Every place. Still our club.</p></div><div className="edition"><span>THE SEASON JOURNAL</span><strong>{data?.season ?? 'MATCHDAY'}</strong><span>{data?.leagueName ?? 'Football, followed closely.'}</span></div></div>
      <div className="data-notice"><Icon name="ball" /><p>{mode === 'demo' ? <><strong>Demo mode.</strong> Fictional clubs, results and fan reactions. Historical snapshot, not a live feed.</> : <><strong>Live mode.</strong> {data ? `Following ${data.team.name} via ${data.source}.` : 'Connecting to the configured feed. No demo substitution.'}</>}</p></div>
      <div className="section-bar"><h2>The season, at a glance</h2><div className="refresh-area"><span>{state.paused ? 'Refresh paused · offline or hidden' : state.refreshing ? 'Checking the feed…' : `Auto-refresh ${refreshMs / 1000}s`}</span><button type="button" className="button-outline" onClick={onRefresh} disabled={state.refreshing || state.paused} aria-label="Refresh football data"><Icon name="refresh" />Refresh</button></div></div>
      <p className="sr-only" role="status">{state.status === 'loading' ? 'Loading football data.' : state.error ? 'Refresh delayed. See the feed status message.' : data ? `${data.team.name} results available. ${consecutiveLosses(data).certainty === 'unknown' ? 'Loss streak unknown.' : `${consecutiveLosses(data).count} consecutive losses.`}` : 'No football data.'}</p>
      {state.error && <div className="error-notice" role="alert"><strong>Refresh needs another try.</strong> {state.error}{state.retryAt && <span> Automatic retry after {new Date(state.retryAt).toLocaleTimeString('en-GB', { timeZone: 'UTC' })} UTC.</span>}{data && <span> Showing the last validated snapshot.</span>}</div>}
      {state.stale && <p className="stale-notice" role="status">Source data is over two minutes old. These results may be stale; last known values remain visible.</p>}
      {data ? <><Overview data={data} /><div className="details-grid"><ResultList data={data} /><LeagueStandings data={data} /></div>{children}
        <div className="source-line"><p>Source: {data.source}</p><p>Source snapshot <time dateTime={data.asOf}>{sourceDate(data.asOf)}</time>{state.checkedAt && <> · Checked <time dateTime={new Date(state.checkedAt).toISOString()}>{new Date(state.checkedAt).toLocaleTimeString('en-GB', { timeZone: 'UTC' })} UTC</time></>}</p></div>
      </> : <section className="panel empty-state" aria-busy={state.status === 'loading' && !state.paused}><h2>{state.paused ? 'Waiting for a connection' : state.status === 'loading' ? 'Getting the matchday picture…' : 'The feed is taking a breather'}</h2><p>{state.paused ? 'Results will load when you are online and this page is visible.' : state.status === 'loading' ? 'Loading validated results and league standings.' : 'Retry is automatic. You can also refresh once the retry window has passed.'}</p></section>}
    </main>
    <footer className="site-footer"><span className="footer-brand">MD / MATCHDAY</span><p>A little perspective. A lot of loyalty.</p><span>{mode === 'demo' ? 'FICTIONAL DEMO · HW3' : 'SOURCE-VERIFIED VALUES ONLY'}</span></footer>
  </>
}

import { useEffect, useMemo, useState } from 'react';
import { Icon } from './Icon.jsx';
import { fetchEvidence } from '../lib/fetchEvidence.js';
import { filterEvidence } from '../lib/filterEvidence.js';

const playerOptions = [
  { value: 'all', label: 'All players' },
  { value: 'Himass', label: 'Himass' },
  { value: 'TanVuu', label: 'TanVuu' },
];
const stageOptions = ['all', 'Quarterfinal', 'Semifinal', 'Final'];

function EvidenceGrid() {
  const [evidence, setEvidence] = useState([]);
  const [playerFilter, setPlayerFilter] = useState('all');
  const [stageFilter, setStageFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const filteredEvidence = useMemo(
    () => filterEvidence(evidence, playerFilter, stageFilter),
    [evidence, playerFilter, stageFilter],
  );

  useEffect(() => {
    const controller = new AbortController();
    const params = new URLSearchParams({ player: playerFilter, stage: stageFilter });

    async function loadEvidence() {
      setLoading(true);
      setError('');

      try {
        const records = await fetchEvidence(fetch, `/evidence.json?${params}`, controller.signal);
        if (!controller.signal.aborted) setEvidence(records);
      } catch (requestError) {
        if (requestError.name !== 'AbortError') setError('Evidence could not be loaded. Try changing a filter to retry.');
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }

    loadEvidence();
    return () => controller.abort();
  }, [playerFilter, stageFilter]);

  return (
    <section className="evidence-section" id="evidence" aria-labelledby="evidence-title" aria-busy={loading}>
      <div className="panel-heading"><div><span className="section-kicker">VISUAL EVIDENCE · SIMULATED</span><h2 id="evidence-title">Signal snapshots</h2></div><span className="evidence-count">{String(filteredEvidence.length).padStart(2, '0')} ITEMS</span></div>
      <div className="evidence-filters">
        <div className="filter-group" role="group" aria-label="Filter evidence by player">
          {playerOptions.map((option) => (
            <button className="filter-chip" key={option.value} type="button" aria-pressed={playerFilter === option.value} onClick={() => setPlayerFilter(option.value)}>{option.label}</button>
          ))}
        </div>
        <div className="filter-group stage-filters" role="group" aria-label="Filter evidence by tournament stage">
          {stageOptions.map((stage) => (
            <button className="filter-chip" key={stage} type="button" aria-pressed={stageFilter === stage} onClick={() => setStageFilter(stage)}>{stage === 'all' ? 'All stages' : stage}</button>
          ))}
        </div>
      </div>
      <p className="filter-status" role="status" aria-live="polite">{loading ? 'Loading simulated evidence…' : error || `${filteredEvidence.length} simulated evidence items shown.`}</p>
      {filteredEvidence.length > 0 ? (
        <div className="evidence-grid">
          {filteredEvidence.map((item, index) => (
            <article className={`evidence-tile evidence-${item.kind}`} key={item._id}>
              <div className="evidence-art" aria-hidden="true">
                {item.kind === 'map' && <><div className="map-grid-lines" /><div className="map-route route-a" /><div className="map-route route-b" /><span className="map-ping ping-a" /><span className="map-ping ping-b" /><span className="map-label">A</span><span className="map-label label-b">B</span></>}
                {item.kind === 'aim' && <><div className="aim-rings"><i /><i /><i /></div><div className="aim-path" /><span className="aim-point point-a" /><span className="aim-point point-b" /><Icon name="crosshair" className="aim-crosshair" size={17} /></>}
                {item.kind === 'timeline' && <><div className="mini-bars">{[26, 42, 33, 56, 47, 74, 52, 83, 61, 91, 68, 76, 48, 65, 40, 58, 31, 52].map((height, i) => <i key={i} style={{ '--bar-height': `${height}%` }} />)}</div><span className="timeline-pulse" /><span className="timeline-pulse pulse-two" /></>}
                <span className="evidence-index">0{index + 1}</span><span className="evidence-sim"><i /> SIM</span>
              </div>
              <div className="evidence-caption"><span><b>{item.label}</b><small>{item.player} · {item.stage} · {item.detail}</small></span><button type="button" aria-label={`Open simulated ${item.label.toLowerCase()} evidence for ${item.player} at ${item.stage}`}><Icon name="arrowUpRight" size={14} /></button></div>
            </article>
          ))}
        </div>
      ) : (
        <div className="evidence-empty">{error ? 'Evidence is temporarily unavailable.' : loading ? 'Fetching evidence…' : 'No evidence matches both filters.'}</div>
      )}
      <div className="evidence-footnote"><Icon name="scan" size={13} /><span>Generated visualizations for UI demo · no real match evidence</span><Icon name="focus" size={13} /></div>
    </section>
  );
}

export { EvidenceGrid };

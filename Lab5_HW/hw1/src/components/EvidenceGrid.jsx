import { Icon } from './Icon.jsx';


function EvidenceGrid({ evidence }) {
  return (
    <section className="evidence-section" id="evidence" aria-labelledby="evidence-title">
      <div className="panel-heading"><div><span className="section-kicker">VISUAL EVIDENCE</span><h2 id="evidence-title">Signal snapshots</h2></div><span className="evidence-count">{String(evidence.length).padStart(2, '0')} ITEMS</span></div>
      <div className="evidence-grid">
        {evidence.map((item, index) => (
          <article className={`evidence-tile evidence-${item.kind}`} key={item.id}>
            <div className="evidence-art" aria-hidden="true">
              {item.kind === 'map' && <><div className="map-grid-lines" /><div className="map-route route-a" /><div className="map-route route-b" /><span className="map-ping ping-a" /><span className="map-ping ping-b" /><span className="map-label">A</span><span className="map-label label-b">B</span></>}
              {item.kind === 'aim' && <><div className="aim-rings"><i /><i /><i /></div><div className="aim-path" /><span className="aim-point point-a" /><span className="aim-point point-b" /><Icon name="crosshair" className="aim-crosshair" size={17} /></>}
              {item.kind === 'timeline' && <><div className="mini-bars">{[26, 42, 33, 56, 47, 74, 52, 83, 61, 91, 68, 76, 48, 65, 40, 58, 31, 52].map((height, i) => <i key={i} style={{ '--bar-height': `${height}%` }} />)}</div><span className="timeline-pulse" /><span className="timeline-pulse pulse-two" /></>}
              <span className="evidence-index">0{index + 1}</span><span className="evidence-sim"><i /> SIM</span>
            </div>
            <div className="evidence-caption"><span><b>{item.label}</b><small>{item.detail}</small></span><button aria-label={`Open simulated ${item.label.toLowerCase()} evidence`}><Icon name="arrowUpRight" size={14} /></button></div>
          </article>
        ))}
      </div>
      <div className="evidence-footnote"><Icon name="scan" size={13} /><span>Generated visualizations for UI demo · no real match evidence</span><Icon name="focus" size={13} /></div>
    </section>
  );
}

export { EvidenceGrid };

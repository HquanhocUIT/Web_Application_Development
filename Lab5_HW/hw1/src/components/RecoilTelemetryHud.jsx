import { Icon } from './Icon.jsx';


function RecoilTelemetryHud({ compact = false }) {
  return (
    <section className={`telemetry-hud${compact ? ' telemetry-compact' : ''}`} aria-label="Simulated recoil telemetry">
      <div className="telemetry-heading"><span className="telemetry-live"><i /> SIMULATED TELEMETRY</span><span className="telemetry-sim">SIM DATA</span></div>
      <div className="telemetry-readings">
        <div className="telemetry-reading"><span className="telemetry-icon"><Icon name="activity" size={13} /></span><span className="telemetry-label">FPS</span><strong>240</strong><small>STABLE</small></div>
        <div className="telemetry-reading"><span className="telemetry-icon orange"><Icon name="crosshair" size={13} /></span><span className="telemetry-label">VERTICAL RECOIL</span><strong>2.84<small>°</small></strong><small className="telemetry-delta">+0.12°</small></div>
        <div className="telemetry-reading"><span className="telemetry-icon violet"><Icon name="audio" size={13} /></span><span className="telemetry-label">SYNC OFFSET</span><strong>+18<small>ms</small></strong><small className="telemetry-good">IN RANGE</small></div>
      </div>
      <div className="telemetry-sparkline" aria-hidden="true"><span>0.0</span><div><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /></div><span><Icon name="scan" size={11} /> STREAM</span></div>
    </section>
  );
}

export { RecoilTelemetryHud };

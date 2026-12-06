import { Icon } from './Icon.jsx';

function RecoilTelemetryHud({ compact = false, telemetry }) {
  const values = telemetry ?? { fps: 240, verticalRecoilDeg: 2.84, syncOffsetMs: 18 };

  return (
    <section className={`telemetry-hud${compact ? ' telemetry-compact' : ''}`} aria-label="Simulated recoil telemetry">
      <div className="telemetry-heading"><span className="telemetry-live"><i /> SIMULATED TELEMETRY</span><span className="telemetry-sim">SIM DATA</span></div>
      <div className="telemetry-readings">
        <div className="telemetry-reading"><span className="telemetry-icon"><Icon name="activity" size={13} /></span><span className="telemetry-label">FPS</span><strong>{values.fps}</strong><small>STABLE</small></div>
        <div className="telemetry-reading"><span className="telemetry-icon orange"><Icon name="crosshair" size={13} /></span><span className="telemetry-label">VERTICAL RECOIL</span><strong>{Number(values.verticalRecoilDeg).toFixed(2)}<small>°</small></strong><small className="telemetry-delta">SIMULATED</small></div>
        <div className="telemetry-reading"><span className="telemetry-icon violet"><Icon name="audio" size={13} /></span><span className="telemetry-label">SYNC OFFSET</span><strong>{values.syncOffsetMs > 0 ? '+' : ''}{values.syncOffsetMs}<small>ms</small></strong><small className="telemetry-good">SIMULATED</small></div>
      </div>
      <div className="telemetry-sparkline" aria-hidden="true"><span>0.0</span><div><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /></div><span><Icon name="scan" size={11} /> STREAM</span></div>
    </section>
  );
}

export { RecoilTelemetryHud };

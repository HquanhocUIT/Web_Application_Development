import { useEffect, useMemo, useState } from 'react';
import { Link, NavLink, useParams } from 'react-router';
import AppealForm from './AppealForm.jsx';
import { AppealProvider } from './AppealContext.jsx';
import { getDossiers } from './api.js';
import { computeMatrix } from './computeMatrix.js';

function BrandMark() {
  return (
    <span className="brand-mark" aria-hidden="true">
      <svg viewBox="0 0 28 28" fill="none">
        <path d="M6 21V7l8-4 8 4v14l-8 4-8-4Z" />
        <path d="m6 7 8 4 8-4M14 11v14M9 15h3m4 0h3" />
      </svg>
    </span>
  );
}

function ArrowIcon() {
  return (
    <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path d="M4 10h12M11 5l5 5-5 5" />
    </svg>
  );
}

function InfoIcon() {
  return (
    <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <circle cx="10" cy="10" r="7.25" />
      <path d="M10 9v4m0-6h.01" />
    </svg>
  );
}

function getDossier(dossiers, playerID) {
  return dossiers.find((dossier) => dossier.playerID.toLowerCase() === playerID?.toLowerCase());
}

export default function FairPlayAppealPortal() {
  const { playerID } = useParams();
  const [dossiers, setDossiers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [reloadToken, setReloadToken] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setIsLoading(true);
    setLoadError('');

    getDossiers(controller.signal)
      .then(setDossiers)
      .catch((error) => {
        if (error.name !== 'AbortError') setLoadError(error.message);
      })
      .finally(() => {
        if (!controller.signal.aborted) setIsLoading(false);
      });

    return () => controller.abort();
  }, [reloadToken]);

  const dossier = getDossier(dossiers, playerID);
  const matrix = useMemo(() => computeMatrix(dossier), [dossier]);

  if (isLoading) {
    return <main className="not-found" role="status" aria-live="polite"><p className="eyebrow">FAIRPLAY TRIBUNAL</p><h1>Loading dossier</h1><p>Connecting to the illustrative case archive...</p></main>;
  }

  if (loadError) {
    return (
      <main className="not-found" aria-labelledby="load-error-title">
        <p className="eyebrow">FAIRPLAY TRIBUNAL</p>
        <h1 id="load-error-title">Dossiers could not load</h1>
        <p role="alert">{loadError}</p>
        <button className="button-link" type="button" onClick={() => setReloadToken((current) => current + 1)}>Try again</button>
      </main>
    );
  }

  if (!dossier) {
    return (
      <main className="not-found">
        <p className="eyebrow">FAIRPLAY TRIBUNAL</p>
        <h1>Dossier not found</h1>
        <p>The selected dossier is not part of this illustrative preview.</p>
        <Link className="button-link" to="/dossier/Himass">View demo dossier</Link>
      </main>
    );
  }

  return (
    <AppealProvider key={dossier.playerID} playerID={dossier.playerID}>
    <div className="portal-shell">
      <header className="topbar">
        <Link className="brand" to="/dossier/Himass" aria-label="FairPlay Tribunal home">
          <BrandMark />
          <span className="brand-copy">
            <strong>FAIRPLAY</strong>
            <small>APPEAL TRIBUNAL</small>
          </span>
        </Link>
        <div className="topbar-center"><span className="online-dot" /> ILLUSTRATIVE REVIEW PORTAL</div>
        <a className="topbar-link" href="#matrix">Review matrix <ArrowIcon /></a>
      </header>

      <main className="page-wrap">
        <div className="demo-notice" role="note">
          <InfoIcon />
          <p><strong>Illustrative demo data.</strong> These fictional scenarios are not allegations, findings, or records about real people.</p>
          <span className="demo-tag">SAMPLE ONLY</span>
        </div>

        <section className="hero" aria-labelledby="page-title">
          <div className="hero-copy">
            <p className="eyebrow"><span className="eyebrow-line" /> COMPETITIVE INTEGRITY · DEMONSTRATION</p>
            <h1 id="page-title">A fair hearing<br /><span>starts with<span className="mobile-break"> context.</span></span></h1>
          </div>
          <p className="hero-note">An illustrative interface for reviewing evidence, context, and proportionality in esports appeals.</p>
        </section>

        <div className="workspace">
          <aside className="dossier-nav" aria-label="Illustrative dossier selection">
            <div className="nav-heading">
              <div><p className="eyebrow">CASE FILES</p><h2>Dossiers</h2></div>
              <span className="case-count">02</span>
            </div>
            <nav className="case-list">
              {dossiers.map((item, index) => (
                <NavLink
                  className={({ isActive }) => `case-link${isActive ? ' active' : ''}`}
                  key={item.playerID}
                  to={`/dossier/${item.playerID}`}
                >
                  <span className="case-number">0{index + 1}</span>
                  <span className="case-link-copy">
                    <strong>{item.playerID}</strong>
                    <small>{item.scenario}</small>
                  </span>
                  <ArrowIcon />
                </NavLink>
              ))}
            </nav>
            <div className="nav-footnote">
              <span className="nav-footnote-mark">i</span>
              <p>Every dossier on this page is a fictional UI sample.</p>
            </div>
          </aside>

          <div className="dossier-content">
            <section className="dossier-heading" aria-labelledby="dossier-title">
              <div className="dossier-title-copy">
                <p className="eyebrow"><span className="status-dot" /> {dossier.reference} <span className="eyebrow-separator">/</span> {dossier.scenario}</p>
                <h2 id="dossier-title">{dossier.playerID}<span className="profile-suffix">’s dossier</span></h2>
                <p className="dossier-subtitle">Illustrative participant profile <span className="subtle-divider">·</span> No real case information</p>
              </div>
              <span className="status-pill"><span /> Demo file</span>
            </section>

            <section className="matrix-panel" id="matrix" aria-labelledby="matrix-title">
              <div className="matrix-heading">
                <div>
                  <p className="eyebrow"><span className="matrix-mark" /> DERIVED FROM SAMPLE INPUTS</p>
                  <h2 id="matrix-title">Disproportionality Matrix</h2>
                </div>
                <span className="matrix-count">{String(matrix.length).padStart(2, '0')} <small>COMPARISONS</small></span>
              </div>
              <p className="matrix-caption">Transparent arithmetic for demonstration only. It does not apply an official rule or produce a tribunal finding.</p>

              <div className="matrix-table-wrap">
                <table className="matrix-table">
                  <thead>
                    <tr><th scope="col">Dimension</th><th scope="col">Sample input</th><th scope="col">Calculation</th><th scope="col">Output</th></tr>
                  </thead>
                  <tbody>
                    {matrix.map((row, index) => (
                      <tr key={row.id}>
                        <th scope="row"><span className="row-index">0{index + 1}</span>{row.label}</th>
                        <td>{row.input}</td>
                        <td><code>{row.method}</code></td>
                        <td><span className="matrix-value">{row.result}</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="matrix-foot">
                <span><InfoIcon /> Sample values only</span>
                <span>All percentages are rounded to the nearest whole number.</span>
              </div>
            </section>

            <div className="detail-grid">
              <section className="detail-card" aria-labelledby="evidence-title">
                <div className="detail-card-heading">
                  <span className="detail-icon evidence-icon" aria-hidden="true">E</span>
                  <div><p className="eyebrow">SAMPLE INVENTORY</p><h3 id="evidence-title">Evidence items</h3></div>
                  <span className="detail-count">{dossier.evidenceAvailable}<small> / {dossier.evidenceExpected}</small></span>
                </div>
                <ul className="evidence-list">
                  {dossier.evidenceItems.map((item, index) => (
                    <li key={item}><span className="evidence-file" aria-hidden="true">0{index + 1}</span><span>{item}</span><span className="file-state">EXAMPLE</span></li>
                  ))}
                </ul>
                <p className="card-footnote">Placeholder labels; no real evidence is represented.</p>
              </section>

              <section className="detail-card context-card" aria-labelledby="context-title">
                <div className="detail-card-heading">
                  <span className="detail-icon context-icon" aria-hidden="true">C</span>
                  <div><p className="eyebrow">SAMPLE INVENTORY</p><h3 id="context-title">Context coverage</h3></div>
                  <span className="detail-count">{dossier.contextAvailable}<small> / {dossier.contextExpected}</small></span>
                </div>
                <div className="coverage-visual" role="img" aria-label={`${dossier.contextAvailable} of ${dossier.contextExpected} illustrative context items represented`}>
                  {Array.from({ length: dossier.contextExpected }, (_, index) => (
                    <span className={index < dossier.contextAvailable ? 'filled' : ''} key={index} />
                  ))}
                </div>
                <p className="context-description">Illustrative context entries are intentionally unnamed. No real participant statement or event detail is implied.</p>
                <div className="context-meta"><span>Reference duration</span><strong>{dossier.comparatorHours}h <small>sample</small></strong></div>
              </section>
            </div>

            <AppealForm />

            <footer className="dossier-footer">
              <span>FAIRPLAY TRIBUNAL <span className="footer-dot">·</span> UI DEMONSTRATION</span>
              <span>Scenario values are fictional and for layout preview only.</span>
            </footer>
          </div>
        </div>
      </main>
    </div>
    </AppealProvider>
  );
}

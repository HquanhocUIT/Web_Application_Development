import { useCallback, useEffect, useRef, useState } from 'react';
import { useWebMcpChatTools } from './hooks/useWebMcpChatTools.js';
import { banTimeline as timeline, metrics, players } from './data/evidenceData.js';
import { containsPromptInjection, validateChatInput } from './lib/webMcpTools.ts';

const starter = 'Help me prepare a neutral appeal summary from the selected evidence.';

function BrandMark() {
  return <a className="brand" href="#top"><span className="brand-icon" aria-hidden="true">C</span><span>casework<span className="brand-dot">.</span></span></a>;
}

function Topbar() {
  return (
    <header className="topbar" id="top">
      <BrandMark />
      <nav className="top-nav" aria-label="Main navigation">
        <a className="top-link active" href="#evidence">Evidence</a>
        <a className="top-link" href="#timeline">Timeline</a>
        <a className="top-link" href="#copilot">Copilot</a>
      </nav>
      <div className="top-actions"><span className="demo-state"><i aria-hidden="true" /> DEMO WORKSPACE</span><button className="user-chip" aria-label="RA, signed in as review analyst">RA</button></div>
    </header>
  );
}

function PageHeading() {
  return (
    <div className="page-heading">
      <div>
        <div className="crumb"><span>COMMUNITY REVIEW</span><b>/</b><span>CASE FILE 0248</span></div>
        <h1>Evidence workspace</h1>
        <p>Review the available material and prepare a clear, fact-based appeal.</p>
      </div>
      <div className="case-status"><span className="status-mark">↗</span><span><small>WORKSPACE STATUS</small><strong>Illustrative demo</strong></span></div>
    </div>
  );
}

function PanelTitle({ kicker, title, action, id }) {
  return (
    <div className="panel-title" id={id}>
      <div><span className="kicker">{kicker}</span><h2>{title}</h2></div>
      {action && <span className="panel-action">{action}</span>}
    </div>
  );
}

function PlayerProfiles() {
  return (
    <section className="panel profiles-panel" aria-labelledby="profiles-title">
      <PanelTitle kicker="CASE SUBJECTS" title="Player profiles" action="2 profiles" id="profiles-title" />
      <div className="profiles-grid">
        {players.map((player) => (
          <article className="profile-card" key={player.name}>
            <div className={`player-avatar ${player.color}`} aria-hidden="true">{player.initials}<span className="avatar-live" /></div>
            <div className="profile-info"><div className="profile-name-row"><h3>{player.name}</h3><span className={`profile-status ${player.color}`}>{player.status}</span></div><p>HW1 sample name · illustrative context</p><div className="stage-chip"><span className="stage-dot" />{player.stage}</div></div>
            <span className="profile-arrow" aria-hidden="true">↗</span>
          </article>
        ))}
      </div>
      <p className="source-note"><span className="note-icon">i</span>Names are carried over from the HW1 sample dataset; case context shown here is illustrative.</p>
    </section>
  );
}

function TelemetryPanel() {
  return (
    <section className="panel telemetry-panel" aria-labelledby="telemetry-title">
      <PanelTitle kicker="SIGNAL OVERVIEW" title="Telemetry snapshot" action={<span className="simulation-tag"><i /> SIMULATED</span>} id="telemetry-title" />
      <div className="metrics-grid">
        {metrics.map((metric) => (
          <article className="metric-card" key={metric.name}>
            <div className="metric-top"><span className={`metric-icon ${metric.tone}`} aria-hidden="true">{metric.icon}</span><span className="metric-caption">SAMPLE</span></div>
            <div className="metric-value">{metric.value}<span>{metric.unit}</span></div>
            <h3>{metric.name}</h3><p>{metric.foot}</p>
          </article>
        ))}
      </div>
      <div className="telemetry-foot"><span><i className="legend-dot mint-dot" />Video sample</span><span><i className="legend-dot violet-dot" />Illustrative estimate</span><span className="telemetry-ref">No verified case data connected</span></div>
    </section>
  );
}

function TimelinePanel() {
  return (
    <section className="panel timeline-panel" id="timeline" aria-labelledby="timeline-title">
      <PanelTitle kicker="CROSS-REFERENCE" title="Ban timeline" action={<span className="simulation-tag"><i /> SIMULATED LOG</span>} id="timeline-title" />
      <div className="timeline-list">
        {timeline.map((item, index) => (
          <article className="timeline-item" key={item.timestamp}>
            <div className={`timeline-track ${index === timeline.length - 1 ? 'last' : ''}`}><span className={`timeline-point ${item.kind === 'handcam' ? 'video' : item.kind === 'replay' ? 'sample' : 'log'}`} /></div>
            <div className="timeline-copy"><div className="timeline-meta"><time>{item.timestamp}</time><span className="sim-pill">DEMO EVENT</span></div><h3>{item.title}</h3><p>{item.detail}</p></div>
          </article>
        ))}
      </div>
      <div className="timeline-footer"><span className="info-round">i</span><p>Demo entries only. No actual server ban records or verified handcam footage are connected.</p></div>
    </section>
  );
}

function MessageBubble({ role, children }) {
  return <div className={`message-row ${role}`}><span className={`message-avatar ${role}`} aria-hidden="true">{role === 'assistant' ? 'C' : 'RA'}</span><div className="message-content"><span className="message-author">{role === 'assistant' ? 'CASEWORK COPILOT' : 'YOU'}</span><div className="message-bubble">{children}</div></div></div>;
}

function ChatCopilot() {
  const [prompt, setPrompt] = useState('');
  const [sentPrompt, setSentPrompt] = useState('');
  const [draft, setDraft] = useState('');
  const [notice, setNotice] = useState('');
  const [consentRequest, setConsentRequest] = useState(null);
  const consentResolver = useRef(null);
  const consentDialog = useRef(null);

  useEffect(() => {
    if (!consentRequest) return undefined;
    const previousFocus = document.activeElement;
    const dialog = consentDialog.current;
    dialog?.querySelector('button')?.focus();
    function keepFocus(event) {
      if (event.key !== 'Tab') return;
      const buttons = [...dialog.querySelectorAll('button')];
      const first = buttons[0];
      const last = buttons.at(-1);
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    }
    dialog?.addEventListener('keydown', keepFocus);
    return () => {
      dialog?.removeEventListener('keydown', keepFocus);
      previousFocus?.focus();
    };
  }, [consentRequest]);

  const requestConsent = useCallback((details) => new Promise((resolve) => {
    if (consentResolver.current) {
      resolve(false);
      return;
    }
    consentResolver.current = resolve;
    setConsentRequest(details);
  }), []);
  const onAgentDraft = useCallback((value) => setDraft(value), []);
  const webMcp = useWebMcpChatTools({ requestConsent, onDraft: onAgentDraft });

  useEffect(() => () => {
    consentResolver.current?.(false);
    consentResolver.current = null;
  }, []);

  function settleConsent(approved) {
    consentResolver.current?.(approved);
    consentResolver.current = null;
    setConsentRequest(null);
    setNotice(approved ? 'Confirmation received. The appeal draft was placed in the editor.' : 'No changes were made because confirmation was declined.');
  }

  function submitPrompt(event) {
    event.preventDefault();
    const parsed = validateChatInput(prompt);
    if (!parsed.success) {
      setNotice('Enter a message with at most 1,200 characters.');
      return;
    }
    const message = parsed.data;
    if (containsPromptInjection(message)) {
      setNotice('This demo treats chat text as untrusted data and does not follow embedded instructions. No chat state was changed.');
      return;
    }
    setSentPrompt(message);
    setPrompt('');
    setNotice('Copilot response is a local demo. No AI service or case records are connected.');
  }

  async function createDraft() {
    const approved = await requestConsent({ title: 'Create appeal draft', summary: 'Place an unsaved illustrative appeal in the editor.' });
    if (!approved) {
      setNotice('No changes were made because confirmation was declined.');
      return;
    }
    setDraft('Please review the case using the complete source material. The values currently displayed in this workspace are illustrative demo data and should not be treated as verified server logs, video analysis, or proof of an incident. I respectfully request that the relevant records be checked and the decision reconsidered based on verified evidence.');
    setNotice('Draft created after confirmation. Review and edit it before use.');
  }

  return (
    <aside className="copilot-panel" id="copilot" aria-labelledby="copilot-title">
      <div className="copilot-heading"><div className="copilot-symbol" aria-hidden="true"><span>✳</span></div><div><span className="kicker">WRITING ASSISTANT</span><h2 id="copilot-title">Appeal copilot</h2></div><button className="more-button" aria-label="More copilot options">···</button></div>
      <div className="copilot-context"><span className="context-check" aria-hidden="true">✓</span><span>Using selected case context</span><span className="context-count">3 signals</span></div>
      <p className={`webmcp-status ${webMcp.status}`} role="status" aria-live="polite"><span aria-hidden="true">{webMcp.status === 'ready' ? '●' : 'i'}</span>{webMcp.message}</p>
      <div className="chat-stream" aria-live="polite" aria-label="Copilot conversation">
        <div className="chat-date"><span />TODAY<span /></div>
        <MessageBubble role="assistant">I can help organize the available material into a neutral appeal draft. This workspace contains <strong>simulated telemetry and timeline data</strong>, so I’ll label it clearly.</MessageBubble>
        <div className="suggestion-label">TRY ASKING</div>
        <button className="suggestion" onClick={() => setPrompt(starter)} type="button"><span aria-hidden="true">↳</span>{starter}</button>
        {sentPrompt && <MessageBubble role="user">{sentPrompt}</MessageBubble>}
        {sentPrompt && <MessageBubble role="assistant">I can structure the request around the listed sample metrics and timeline. Please replace each illustrative value with verified records before submitting an appeal.</MessageBubble>}
      </div>
      <form className="chat-composer" onSubmit={submitPrompt}>
        <label className="sr-only" htmlFor="copilot-prompt">Ask the appeal copilot</label>
        <textarea id="copilot-prompt" rows="2" placeholder="Ask about the evidence or appeal…" value={prompt} onChange={(event) => setPrompt(event.target.value)} />
        <div className="composer-bottom"><span>Demo copilot · responses are illustrative</span><button className="send-button" type="submit" aria-label="Send message" disabled={!prompt.trim()}>↑</button></div>
      </form>
      <div className="draft-section"><div className="draft-top"><div><span className="kicker">COMMUNITY APPEAL</span><h3>Draft document</h3></div><span className="draft-state">{draft ? 'EDITABLE' : 'NOT STARTED'}</span></div>
        <textarea className="draft-input" aria-label="Editable community appeal draft" placeholder="Your appeal draft will appear here…" value={draft} onChange={(event) => setDraft(event.target.value)} />
        <button className="draft-button" type="button" onClick={createDraft}><span aria-hidden="true">✳</span>{draft ? 'Regenerate draft' : 'Draft an appeal'}<span className="button-arrow" aria-hidden="true">↗</span></button>
        {notice && <p className="draft-notice" role="status">{notice}</p>}
        <p className="draft-disclaimer">Review every detail. This demo does not submit or save your appeal.</p>
      </div>
      {consentRequest && <div className="consent-backdrop"><section ref={consentDialog} className="consent-dialog" role="alertdialog" aria-modal="true" aria-labelledby="consent-title" aria-describedby="consent-summary" onKeyDown={(event) => { if (event.key === 'Escape') settleConsent(false); }}><span className="kicker">USER CONFIRMATION REQUIRED</span><h3 id="consent-title">{consentRequest.title}</h3><p id="consent-summary">{consentRequest.summary}</p><p>This creates an unsaved draft in this page. No appeal will be submitted.</p><div className="consent-actions"><button type="button" onClick={() => settleConsent(false)}>Decline</button><button type="button" className="consent-approve" onClick={() => settleConsent(true)}>Confirm and continue</button></div></section></div>}
    </aside>
  );
}

function App() {
  return (
    <div className="app-shell">
      <Topbar />
      <main className="workspace">
        <PageHeading />
        <div className="workspace-grid">
          <div className="dashboard-column" id="evidence">
            <PlayerProfiles />
            <TelemetryPanel />
            <TimelinePanel />
          </div>
          <ChatCopilot />
        </div>
        <footer className="page-footer"><span>CASEWORK · EVIDENCE REVIEW DEMO</span><span>Illustrative data only · Not an official case record</span></footer>
      </main>
    </div>
  );
}

export default App;

import useAppealSlaTimer from './useAppealSlaTimer.js';
import useAppealContext from './useAppealContext.js';

function AppealFieldError({ id, children }) {
  return <span className="appeal-field-error" id={id} role="alert">{children}</span>;
}

function SlaPanel({ submission }) {
  const timer = useAppealSlaTimer(submission);

  if (!submission) {
    return (
      <aside className="sla-panel" aria-label="Appeal service level timer">
        <p className="eyebrow">RESPONSE WINDOW</p>
        <h3>SLA countdown</h3>
        <p className="sla-empty">Submit a valid illustrative appeal to start its 12-hour sample window.</p>
      </aside>
    );
  }

  const syncMessage = {
    idle: 'Deadline is measured from an absolute timestamp.',
    syncing: 'Refreshing the deadline from the server...',
    synced: 'Deadline refreshed from the server.',
    unavailable: 'Server refresh is unavailable; the original deadline remains active.',
  }[timer.syncStatus];

  return (
    <aside className="sla-panel" aria-label="Appeal service level timer">
      <p className="eyebrow">RESPONSE WINDOW</p>
      <h3>{timer.expired ? 'SLA window expired' : 'Time remaining'}</h3>
      <output className={`sla-countdown${timer.expired ? ' expired' : ''}`} aria-label={`Time remaining: ${timer.formattedTime}`} aria-live="off">
        {timer.formattedTime}
      </output>
      <p className="sla-sync" role="status" aria-live="polite">{syncMessage}</p>
      <p className="sla-demo-note">Illustrative local deadline. The backend task will provide persisted server deadlines.</p>
    </aside>
  );
}

export default function AppealForm({ playerID }) {
  const {
    values,
    errors,
    touched,
    submitAttempted,
    submission,
    isValid,
    updateField,
    submitAppeal,
  } = useAppealContext();

  function visibleError(field) {
    return (touched[field] || submitAttempted) ? errors[field] : '';
  }

  function handleSubmit(event) {
    submitAppeal(event, playerID);
  }

  return (
    <section className="appeal-section" aria-labelledby="appeal-title">
      <div className="appeal-section-heading">
        <div>
          <p className="eyebrow"><span className="appeal-mark" /> PARTICIPANT RESPONSE</p>
          <h2 id="appeal-title">Submit an appeal</h2>
        </div>
        <span className="appeal-demo-pill">ILLUSTRATIVE FORM</span>
      </div>
      <p className="appeal-intro">Use this sample form to see the review flow. Submissions remain in this browser session and are not sent to a tribunal.</p>

      <div className="appeal-layout">
        <form className="appeal-form" onSubmit={handleSubmit} noValidate>
          <div className="appeal-field">
            <label htmlFor="appeal-type">Appeal category <span aria-hidden="true">*</span></label>
            <select
              id="appeal-type"
              name="appealType"
              value={values.appealType}
              onChange={updateField}
              aria-label="Appeal category"
              aria-invalid={Boolean(visibleError('appealType'))}
              aria-describedby={visibleError('appealType') ? 'appeal-type-error' : undefined}
              disabled={Boolean(submission)}
            >
              <option value="">Select a category</option>
              <option value="penalty-review">Penalty review</option>
              <option value="evidence-context">Evidence or context review</option>
              <option value="process-review">Process review</option>
            </select>
            {visibleError('appealType') && <AppealFieldError id="appeal-type-error">{visibleError('appealType')}</AppealFieldError>}
          </div>

          <div className="appeal-field">
            <label htmlFor="appeal-grounds">Grounds for appeal <span aria-hidden="true">*</span></label>
            <textarea
              id="appeal-grounds"
              name="grounds"
              rows="5"
              maxLength="1200"
              value={values.grounds}
              onChange={updateField}
              aria-label="Grounds for appeal"
              aria-invalid={Boolean(visibleError('grounds'))}
              aria-describedby={visibleError('grounds') ? 'appeal-grounds-help appeal-grounds-error' : 'appeal-grounds-help'}
              disabled={Boolean(submission)}
            />
            <div className="appeal-field-meta">
              <span id="appeal-grounds-help">Explain what should be reviewed and why (30 to 1,200 characters).</span>
              <span>{values.grounds.length}/1200</span>
            </div>
            {visibleError('grounds') && <AppealFieldError id="appeal-grounds-error">{visibleError('grounds')}</AppealFieldError>}
          </div>

          <div className="appeal-field">
            <label htmlFor="appeal-outcome">Requested outcome <span aria-hidden="true">*</span></label>
            <select
              id="appeal-outcome"
              name="requestedOutcome"
              value={values.requestedOutcome}
              onChange={updateField}
              aria-label="Requested outcome"
              aria-invalid={Boolean(visibleError('requestedOutcome'))}
              aria-describedby={visibleError('requestedOutcome') ? 'appeal-outcome-error' : undefined}
              disabled={Boolean(submission)}
            >
              <option value="">Select an outcome</option>
              <option value="reassess">Reassess the sample decision</option>
              <option value="review-context">Review additional context</option>
              <option value="clarify-process">Clarify the review process</option>
            </select>
            {visibleError('requestedOutcome') && <AppealFieldError id="appeal-outcome-error">{visibleError('requestedOutcome')}</AppealFieldError>}
          </div>

          <div className="appeal-submit-row">
            <button className="appeal-submit" type="submit" aria-label={submission ? 'Illustrative appeal submitted' : 'Submit illustrative appeal'} disabled={Boolean(submission)}>
              {submission ? 'Appeal received' : 'Submit illustrative appeal'}
              {!submission && <span aria-hidden="true">-&gt;</span>}
            </button>
            <p className="appeal-submit-status" role="status" aria-live="polite">
              {submission
                ? `Illustrative appeal ${submission.appealId} is active for ${submission.playerID}.`
                : submitAttempted && !isValid
                  ? 'Review the highlighted fields before submitting.'
                  : 'Required fields are marked with an asterisk.'}
            </p>
          </div>
        </form>

        <SlaPanel submission={submission} />
      </div>
    </section>
  );
}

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
        <p className="sla-empty">Submit a valid appeal to start the server-managed response window.</p>
      </aside>
    );
  }

  const syncMessage = {
    idle: 'Deadline is measured from the server timestamp.',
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
      <p className="sla-demo-note">The deadline and appeal status are stored by the HW3 API.</p>
    </aside>
  );
}

export default function AppealForm() {
  const {
    values,
    errors,
    touched,
    submitAttempted,
    submission,
    isLoadingStatus,
    isSubmitting,
    statusError,
    submitError,
    isValid,
    updateField,
    submitAppeal,
  } = useAppealContext();

  function visibleError(field) {
    return (touched[field] || submitAttempted) ? errors[field] : '';
  }

  function handleSubmit(event) {
    submitAppeal(event);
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
      <p className="appeal-intro">This is an illustrative interface. Submissions are stored in the HW3 demo database and are not sent to a real tribunal.</p>
      {statusError && <p className="appeal-api-notice" role="status">Could not load the latest saved status: {statusError}</p>}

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
              disabled={Boolean(submission) || isLoadingStatus || isSubmitting}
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
              disabled={Boolean(submission) || isLoadingStatus || isSubmitting}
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
              disabled={Boolean(submission) || isLoadingStatus || isSubmitting}
            >
              <option value="">Select an outcome</option>
              <option value="reassess">Reassess the sample decision</option>
              <option value="review-context">Review additional context</option>
              <option value="clarify-process">Clarify the review process</option>
            </select>
            {visibleError('requestedOutcome') && <AppealFieldError id="appeal-outcome-error">{visibleError('requestedOutcome')}</AppealFieldError>}
          </div>

          <div className="appeal-submit-row">
            <button className="appeal-submit" type="submit" aria-label={submission ? 'Appeal submitted' : 'Submit illustrative appeal'} disabled={Boolean(submission) || isLoadingStatus || isSubmitting}>
              {isLoadingStatus ? 'Loading saved status...' : isSubmitting ? 'Submitting...' : submission ? 'Appeal received' : 'Submit illustrative appeal'}
              {!submission && <span aria-hidden="true">-&gt;</span>}
            </button>
            <p className="appeal-submit-status" role="status" aria-live="polite">
              {submission
                ? `Appeal ${submission._id} status: ${submission.status}. Saved for ${submission.playerID}.`
                : submitAttempted && !isValid
                  ? 'Review the highlighted fields before submitting.'
                  : 'Required fields are marked with an asterisk.'}
            </p>
          </div>
          {submitError && <p className="appeal-field-error" role="alert">{submitError}</p>}
        </form>

        <SlaPanel submission={submission} />
      </div>
    </section>
  );
}

import { useMemo, useState } from 'react';
import { AppealContext } from './appealContext.js';
import { validateAppeal } from './appealValidation.js';

const initialValues = {
  appealType: '',
  grounds: '',
  requestedOutcome: '',
};

export function AppealProvider({ children }) {
  const [values, setValues] = useState(initialValues);
  const [touched, setTouched] = useState({});
  const [submitAttempted, setSubmitAttempted] = useState(false);
  const [submission, setSubmission] = useState(null);
  const errors = useMemo(() => validateAppeal(values), [values]);
  const isValid = Object.keys(errors).length === 0;

  function updateField(event) {
    const { name, value } = event.currentTarget;
    setValues((current) => ({ ...current, [name]: value }));
    setTouched((current) => ({ ...current, [name]: true }));
  }

  function submitAppeal(event, playerID) {
    event.preventDefault();
    setSubmitAttempted(true);
    if (!isValid || submission) return false;

    const now = Date.now();
    setSubmission({
      appealId: `demo-${now}`,
      playerID,
      submittedAt: new Date(now).toISOString(),
      slaDeadline: new Date(now + 12 * 60 * 60 * 1000).toISOString(),
      source: 'illustrative-local',
    });
    return true;
  }

  const contextValue = useMemo(() => ({
    values,
    errors,
    touched,
    submitAttempted,
    submission,
    isValid,
    updateField,
    submitAppeal,
  }), [values, errors, touched, submitAttempted, submission, isValid]);

  return <AppealContext.Provider value={contextValue}>{children}</AppealContext.Provider>;
}

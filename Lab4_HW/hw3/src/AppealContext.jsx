import { useEffect, useMemo, useState } from 'react';
import { AppealContext } from './appealContext.js';
import { validateAppeal } from './appealValidation.js';
import { createAppeal, getLatestAppeal } from './api.js';

const initialValues = {
  appealType: '',
  grounds: '',
  requestedOutcome: '',
};

export function AppealProvider({ children, playerID }) {
  const [values, setValues] = useState(initialValues);
  const [touched, setTouched] = useState({});
  const [submitAttempted, setSubmitAttempted] = useState(false);
  const [submission, setSubmission] = useState(null);
  const [isLoadingStatus, setIsLoadingStatus] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [statusError, setStatusError] = useState('');
  const [submitError, setSubmitError] = useState('');
  const errors = useMemo(() => validateAppeal(values), [values]);
  const isValid = Object.keys(errors).length === 0;

  useEffect(() => {
    const controller = new AbortController();

    async function restoreLatestAppeal() {
      setIsLoadingStatus(true);
      setStatusError('');
      try {
        const appeal = await getLatestAppeal(playerID, controller.signal);
        setSubmission(appeal);
      } catch (error) {
        if (error.name !== 'AbortError') setStatusError(error.message);
      } finally {
        if (!controller.signal.aborted) setIsLoadingStatus(false);
      }
    }

    restoreLatestAppeal();
    return () => controller.abort();
  }, [playerID]);

  function updateField(event) {
    const { name, value } = event.currentTarget;
    setValues((current) => ({ ...current, [name]: value }));
    setTouched((current) => ({ ...current, [name]: true }));
  }

  async function submitAppeal(event) {
    event.preventDefault();
    setSubmitAttempted(true);
    if (!isValid || submission || isSubmitting) return false;

    setIsSubmitting(true);
    setSubmitError('');
    try {
      const appeal = await createAppeal({ playerID, ...values });
      setSubmission(appeal);
      setStatusError('');
      return true;
    } catch (error) {
      setSubmitError(error.message);
      return false;
    } finally {
      setIsSubmitting(false);
    }
  }

  const contextValue = useMemo(() => ({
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
  }), [values, errors, touched, submitAttempted, submission, isLoadingStatus, isSubmitting, statusError, submitError, isValid]);

  return <AppealContext.Provider value={contextValue}>{children}</AppealContext.Provider>;
}

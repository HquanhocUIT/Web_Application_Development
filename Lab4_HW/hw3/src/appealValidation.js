export function validateAppeal(values) {
  const errors = {};
  const grounds = values.grounds.trim();

  if (!values.appealType) errors.appealType = 'Choose an appeal category.';
  if (grounds.length < 30) errors.grounds = 'Provide at least 30 characters so the review has context.';
  if (grounds.length > 1200) errors.grounds = 'Keep the explanation under 1,200 characters.';
  if (!values.requestedOutcome) errors.requestedOutcome = 'Choose the outcome you are requesting.';

  return errors;
}

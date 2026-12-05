export const EFFORT_ACTORS = Object.freeze({
  EM: 'EM',
  AI_DO: 'AI_DO',
});

export const SAMPLE_EFFORT_SIGNALS = Object.freeze([
  Object.freeze({ id: 'sample-em', actor: EFFORT_ACTORS.EM, steps: 100, multiplier: 0.1 }),
  Object.freeze({ id: 'sample-ai-do', actor: EFFORT_ACTORS.AI_DO, steps: 1, multiplier: 50 }),
]);

export function effortLogReducer(log, action) {
  if (action.type !== 'ADD_SIGNAL') return log;

  const { id, actor, steps, multiplier } = action.signal ?? {};
  if (
    typeof id !== 'string' || id.length === 0 ||
    !Object.values(EFFORT_ACTORS).includes(actor) ||
    !Number.isFinite(steps) || steps <= 0 ||
    !Number.isFinite(multiplier) || multiplier <= 0 ||
    log.some((signal) => signal.id === id)
  ) {
    return log;
  }

  const signal = Object.freeze({ id, actor, steps, multiplier });
  return [...log, signal];
}

export function summarizeEffort(log) {
  return log.reduce((totals, signal) => {
    totals[signal.actor] += signal.steps * signal.multiplier;
    return totals;
  }, { [EFFORT_ACTORS.EM]: 0, [EFFORT_ACTORS.AI_DO]: 0 });
}

export function getEffortImbalance(totals) {
  const { EM, AI_DO } = totals;
  if (EM === AI_DO) return null;

  const largerActor = EM > AI_DO ? EFFORT_ACTORS.EM : EFFORT_ACTORS.AI_DO;
  const smaller = Math.min(EM, AI_DO);
  const ratio = smaller === 0 ? Infinity : Math.max(EM, AI_DO) / smaller;

  if (ratio < 2) return null;
  return { largerActor, ratio };
}

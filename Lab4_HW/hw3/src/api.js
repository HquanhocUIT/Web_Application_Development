async function requestJson(url, options = {}) {
  let response;
  try {
    response = await fetch(url, options);
  } catch (error) {
    if (error.name === 'AbortError') throw error;
    throw new Error('The HW3 API is unreachable. Start it with npm run server.');
  }

  const payload = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(payload.error || 'The request could not be completed.');
  return payload;
}

export async function getDossiers(signal) {
  const { dossiers } = await requestJson('/api/dossiers', { signal });
  return dossiers;
}

export async function getLatestAppeal(playerID, signal) {
  const { appeal } = await requestJson(`/api/dossiers/${encodeURIComponent(playerID)}/appeals/latest`, { signal });
  return appeal;
}

export async function createAppeal(values) {
  const { appeal } = await requestJson('/api/appeals', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(values),
  });
  return appeal;
}

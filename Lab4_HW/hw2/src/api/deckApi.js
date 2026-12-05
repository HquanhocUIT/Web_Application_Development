async function requestJson(path, options) {
  let response;

  try {
    response = await fetch(`/api${path}`, options);
  } catch {
    throw new Error('Cannot reach the server. Check that the backend is running.');
  }

  let payload;
  try {
    payload = await response.json();
  } catch {
    throw new Error('The server returned an unreadable response.');
  }

  if (!response.ok) {
    throw new Error(payload.error || 'The request could not be completed.');
  }

  return payload;
}

export async function getProfiles() {
  const { profiles } = await requestJson('/profiles');
  return profiles;
}

export async function getSwipeHistory() {
  const { history } = await requestJson('/swipe/history');
  return history;
}

export async function createSwipe(profileId, action) {
  const { swipe } = await requestJson('/swipe', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ profileId, action }),
  });
  return swipe;
}

export async function undoLastSwipe() {
  const { removed } = await requestJson('/swipe/history/last', { method: 'DELETE' });
  return removed;
}

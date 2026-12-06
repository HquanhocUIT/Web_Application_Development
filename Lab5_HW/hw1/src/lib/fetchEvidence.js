async function fetchEvidence(fetchImpl, url, signal) {
  const response = await fetchImpl(url, { signal });
  if (!response.ok) throw new Error(`Evidence request failed (${response.status}).`);
  return response.json();
}

export { fetchEvidence };

const REELS_ENDPOINT = '/api/v2/reels'

async function readJsonResponse(response, action) {
  if (!response.ok) {
    throw new Error(`${action} failed (${response.status}).`)
  }
  return response.json()
}

export async function fetchReels(fetchImplementation = fetch, signal) {
  const response = await fetchImplementation(REELS_ENDPOINT, { signal })
  const data = await readJsonResponse(response, 'Reels request')
  if (!Array.isArray(data)) {
    throw new Error('The reels service returned an invalid response.')
  }
  return data
}

export async function sendEndorsement(reelId, fetchImplementation = fetch) {
  const encodedId = encodeURIComponent(reelId)
  const response = await fetchImplementation(`${REELS_ENDPOINT}/${encodedId}/endorse`, {
    method: 'PATCH',
  })
  return readJsonResponse(response, 'Endorse request')
}

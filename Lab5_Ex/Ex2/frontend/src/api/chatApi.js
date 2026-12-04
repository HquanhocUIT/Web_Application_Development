async function requestJson(path, user, options = {}) {
  const token = await user.getIdToken()
  const response = await fetch(path, {
    ...options,
    headers: {
      Authorization: `Bearer ${token}`,
      ...(options.body ? { 'Content-Type': 'application/json' } : {}),
      ...options.headers,
    },
  })
  const body = await response.json().catch(() => ({}))
  if (!response.ok) throw new Error(body.error || 'The chat service could not complete this request.')
  return body
}

export function listRooms(user) {
  return requestJson('/api/v1/rooms', user)
}

export function postRoomMessage(roomId, text, user) {
  return requestJson(`/api/v1/rooms/${encodeURIComponent(roomId)}/messages`, user, {
    method: 'POST',
    body: JSON.stringify({ text }),
  })
}

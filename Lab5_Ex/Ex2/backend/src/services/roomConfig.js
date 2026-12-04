const roomIdPattern = /^[a-z0-9][a-z0-9_-]{0,47}$/
const roles = new Set(['member', 'moderator', 'admin'])

export function parseRoomConfig(value) {
  let parsed
  try {
    parsed = JSON.parse(value)
  } catch {
    throw new Error('ROOM_MEMBERS_JSON must be valid JSON.')
  }
  if (!parsed || Array.isArray(parsed) || typeof parsed !== 'object') {
    throw new Error('ROOM_MEMBERS_JSON must map room IDs to room configuration.')
  }

  return Object.entries(parsed).map(([roomId, room]) => {
    if (!roomIdPattern.test(roomId) || !room || typeof room !== 'object' || Array.isArray(room)) {
      throw new Error(`Invalid room configuration: ${roomId}.`)
    }
    if (typeof room.name !== 'string' || !room.name.trim() || !Array.isArray(room.members)) {
      throw new Error(`Room ${roomId} requires a name and members array.`)
    }
    const members = room.members.map(({ uid, role = 'member' } = {}) => {
      if (typeof uid !== 'string' || !uid.trim() || !roles.has(role)) {
        throw new Error(`Room ${roomId} contains an invalid member.`)
      }
      return { uid: uid.trim(), role }
    })
    if (new Set(members.map(({ uid }) => uid)).size !== members.length) {
      throw new Error(`Room ${roomId} contains duplicate members.`)
    }
    return { roomId, name: room.name.trim(), members }
  })
}

export function isRoomMember(room, uid) {
  if (!room || typeof uid !== 'string') return null
  return room.members?.find((member) => member.uid === uid) ?? null
}

export async function findRoomMembership(Room, roomId, uid) {
  const room = await Room.findOne({ roomId, 'members.uid': uid }).lean()
  const member = isRoomMember(room, uid)
  return member ? { room, member } : null
}

export function isValidRoomId(roomId) {
  return typeof roomId === 'string' && /^[a-z0-9][a-z0-9_-]{0,47}$/i.test(roomId)
}

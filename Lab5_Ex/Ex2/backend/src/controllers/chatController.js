import { findRoomMembership, isValidRoomId } from '../services/roomAccess.js'

export function createListRoomsHandler({ Room }) {
  return async function listRooms(request, response, next) {
    try {
      const rooms = await Room.find({ 'members.uid': request.user.uid })
        .select('roomId name')
        .sort({ name: 1 })
        .lean()
      return response.json(rooms)
    } catch (error) {
      return next(error)
    }
  }
}

export function createListMessagesHandler({ Room, Message }) {
  return async function listMessages(request, response, next) {
    const { roomId } = request.params
    if (!isValidRoomId(roomId)) {
      return response.status(400).json({ error: 'Invalid room ID.' })
    }

    try {
      const access = await findRoomMembership(Room, roomId, request.user.uid)
      if (!access) return response.status(404).json({ error: 'Room not found.' })

      const requestedLimit = Number.parseInt(request.query.limit, 10)
      const limit = Number.isInteger(requestedLimit) ? Math.min(Math.max(requestedLimit, 1), 100) : 50
      const messages = await Message.find({ roomId })
        .sort({ createdAt: -1, _id: -1 })
        .limit(limit)
        .lean()

      return response.json(messages.reverse())
    } catch (error) {
      return next(error)
    }
  }
}

export function createPostMessageHandler({ Room, Message }) {
  return async function postMessage(request, response, next) {
    const { roomId } = request.params
    const text = typeof request.body?.text === 'string' ? request.body.text.trim() : ''

    if (!isValidRoomId(roomId)) {
      return response.status(400).json({ error: 'Invalid room ID.' })
    }
    if (text.length < 1 || text.length > 2000) {
      return response.status(400).json({ error: 'Message must contain 1 to 2000 characters.' })
    }

    try {
      const access = await findRoomMembership(Room, roomId, request.user.uid)
      if (!access) return response.status(404).json({ error: 'Room not found.' })

      const message = await Message.create({
        roomId,
        senderUid: request.user.uid,
        senderName: String(request.user.name || request.user.email?.split('@')[0] || 'Member').slice(0, 80),
        role: access.member.role,
        text,
      })

      return response.status(201).json(message)
    } catch (error) {
      return next(error)
    }
  }
}

export function createPusherAuthHandler({ Room, pusher }) {
  return async function authorizeRoomChannel(request, response, next) {
    const { socket_id: socketId, channel_name: channelName } = request.body ?? {}
    const match = typeof channelName === 'string'
      ? channelName.match(/^private-room-([a-z0-9][a-z0-9_-]{0,47})$/i)
      : null

    if (!socketId || !match) {
      return response.status(400).json({ error: 'Invalid Pusher authorization request.' })
    }

    try {
      const access = await findRoomMembership(Room, match[1].toLowerCase(), request.user.uid)
      if (!access) return response.status(403).json({ error: 'Room access denied.' })

      return response.json(pusher.authorizeChannel(socketId, channelName))
    } catch (error) {
      return next(error)
    }
  }
}

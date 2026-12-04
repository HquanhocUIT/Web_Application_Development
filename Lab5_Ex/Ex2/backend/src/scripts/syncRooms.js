import 'dotenv/config'
import mongoose from 'mongoose'
import Room from '../models/Room.js'
import { connectDatabase } from '../config/database.js'
import { parseRoomConfig } from '../services/roomConfig.js'

try {
  if (!process.env.ROOM_MEMBERS_JSON) throw new Error('ROOM_MEMBERS_JSON is required.')
  await connectDatabase(process.env.MONGODB_URI)
  const rooms = parseRoomConfig(process.env.ROOM_MEMBERS_JSON)
  for (const room of rooms) {
    await Room.updateOne({ roomId: room.roomId }, { $set: room }, { upsert: true, runValidators: true })
  }
  console.info(`Synchronized ${rooms.length} room(s).`)
} catch (error) {
  console.error('Could not synchronize room membership.', error.message)
  process.exitCode = 1
} finally {
  await mongoose.disconnect()
}

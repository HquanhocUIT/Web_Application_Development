import mongoose from 'mongoose'

const memberSchema = new mongoose.Schema({
  uid: { type: String, required: true, trim: true },
  role: { type: String, enum: ['member', 'moderator', 'admin'], default: 'member' },
}, { _id: false })

const roomSchema = new mongoose.Schema({
  roomId: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
    match: /^[a-z0-9][a-z0-9_-]{0,47}$/,
  },
  name: { type: String, required: true, trim: true, maxlength: 80 },
  members: { type: [memberSchema], default: [] },
}, { timestamps: true, versionKey: false })

const Room = mongoose.models.Room ?? mongoose.model('Room', roomSchema)

export default Room

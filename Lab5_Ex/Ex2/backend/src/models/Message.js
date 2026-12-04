import mongoose from 'mongoose'

const messageSchema = new mongoose.Schema({
  roomId: {
    type: String,
    required: true,
    trim: true,
    lowercase: true,
    match: /^[a-z0-9][a-z0-9_-]{0,47}$/,
  },
  senderUid: { type: String, required: true, trim: true, maxlength: 128 },
  senderName: { type: String, required: true, trim: true, maxlength: 80 },
  role: { type: String, enum: ['member', 'moderator', 'admin'], required: true },
  text: { type: String, required: true, trim: true, minlength: 1, maxlength: 2000 },
}, {
  timestamps: true,
  versionKey: false,
})

messageSchema.index({ roomId: 1, createdAt: -1, _id: -1 })

const Message = mongoose.models.Message ?? mongoose.model('Message', messageSchema)

export default Message

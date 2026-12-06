import mongoose from 'mongoose';

const messageSchema = new mongoose.Schema(
  {
    roomId: { type: mongoose.Schema.Types.ObjectId, ref: 'Room', required: true },
    text: { type: String, required: true, trim: true, minlength: 1, maxlength: 1000 },
    senderUid: { type: String, required: true, trim: true, maxlength: 128 },
    senderName: { type: String, required: true, trim: true, maxlength: 60, default: 'Community member' },
  },
  { timestamps: true, versionKey: false },
);

messageSchema.index({ roomId: 1, createdAt: -1 });

export const Message = mongoose.model('Message', messageSchema);

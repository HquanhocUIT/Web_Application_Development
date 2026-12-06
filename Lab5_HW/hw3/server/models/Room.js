import mongoose from 'mongoose';

const roomSchema = new mongoose.Schema(
  {
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      match: /^[a-z0-9-]+$/,
      maxlength: 80,
    },
    name: { type: String, required: true, trim: true, maxlength: 100 },
    subtitle: { type: String, required: true, trim: true, maxlength: 120 },
    description: { type: String, required: true, trim: true, maxlength: 240 },
  },
  { timestamps: true, versionKey: false },
);

export const Room = mongoose.model('Room', roomSchema);

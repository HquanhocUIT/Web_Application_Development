import mongoose from 'mongoose'

const reelSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true,
    maxlength: 140,
  },
  creator: {
    type: String,
    required: true,
    trim: true,
    maxlength: 80,
  },
  handle: {
    type: String,
    trim: true,
    maxlength: 40,
  },
  description: {
    type: String,
    trim: true,
    maxlength: 280,
  },
  category: {
    type: String,
    trim: true,
    maxlength: 40,
  },
  videoUrl: {
    type: String,
    required: true,
    trim: true,
    match: /^https?:\/\//i,
  },
  accent: {
    type: String,
    enum: ['coral', 'blue', 'lime'],
    default: 'blue',
  },
  endorsements: {
    type: Number,
    default: 0,
    min: 0,
    validate: {
      validator: Number.isSafeInteger,
      message: 'Endorsements must be a safe integer.',
    },
  },
}, {
  timestamps: true,
  versionKey: false,
})

const Reel = mongoose.models.Reel ?? mongoose.model('Reel', reelSchema)

export default Reel

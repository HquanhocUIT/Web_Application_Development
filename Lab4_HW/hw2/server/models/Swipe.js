import mongoose from 'mongoose';

const swipeSchema = new mongoose.Schema({
  profile: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Profile',
    required: true,
  },
  action: {
    type: String,
    required: true,
    enum: ['LIKE', 'DISLIKE', 'SWIPE_UP'],
  },
}, { timestamps: true });

export default mongoose.model('Swipe', swipeSchema);

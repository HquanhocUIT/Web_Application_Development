import mongoose from 'mongoose';

const profileSchema = new mongoose.Schema({
  slug: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    lowercase: true,
    match: /^[a-z0-9-]+$/,
  },
  name: { type: String, required: true, trim: true, maxlength: 80 },
  age: { type: Number, required: true, min: 18, max: 120 },
  location: { type: String, required: true, trim: true, maxlength: 120 },
  bio: { type: String, required: true, trim: true, maxlength: 500 },
  interests: [{ type: String, trim: true, maxlength: 40 }],
  image: { type: String, required: true, trim: true },
  alt: { type: String, required: true, trim: true, maxlength: 200 },
  order: { type: Number, required: true, min: 0 },
}, { timestamps: true });

export default mongoose.model('Profile', profileSchema);

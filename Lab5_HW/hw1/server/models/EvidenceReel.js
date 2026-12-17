import mongoose from 'mongoose';

const evidenceReelSchema = new mongoose.Schema({
  video: {
    url: { type: String, required: true, trim: true, maxlength: 2048, match: /^(https?:\/\/|\/(?!\/))/ },
    frameRate: { type: Number, min: 1, max: 240, default: 30 },
  },
  player: { type: String, required: true, trim: true, maxlength: 80 },
  stage: { type: String, required: true, trim: true, maxlength: 80 },
  label: { type: String, required: true, trim: true, maxlength: 100 },
  detail: { type: String, required: true, trim: true, maxlength: 160 },
  kind: { type: String, enum: ['map', 'aim', 'timeline'], required: true },
  telemetry: {
    fps: { type: Number, min: 0, max: 1000, required: true },
    verticalRecoilDeg: { type: Number, min: -180, max: 180, required: true },
    syncOffsetMs: { type: Number, min: -60000, max: 60000, required: true },
  },
  endorseCount: { type: Number, min: 0, default: 0, required: true },
}, { timestamps: true, versionKey: false });

export const EvidenceReel = mongoose.model('EvidenceReel', evidenceReelSchema);

import mongoose from 'mongoose';

const appealSignatureSchema = new mongoose.Schema({
  reelId: { type: mongoose.Schema.Types.ObjectId, ref: 'EvidenceReel', required: true },
  voterHash: { type: String, required: true, minlength: 64, maxlength: 64 },
}, { timestamps: true, versionKey: false });

appealSignatureSchema.index({ reelId: 1, voterHash: 1 }, { unique: true });

export const AppealSignature = mongoose.model('AppealSignature', appealSignatureSchema);

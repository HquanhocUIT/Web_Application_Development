import mongoose from 'mongoose';

const appealSchema = new mongoose.Schema({
  dossier: { type: mongoose.Schema.Types.ObjectId, ref: 'Dossier', required: true },
  playerID: { type: String, required: true, trim: true, maxlength: 80 },
  appealType: {
    type: String,
    required: true,
    enum: ['penalty-review', 'evidence-context', 'process-review'],
  },
  grounds: { type: String, required: true, trim: true, minlength: 30, maxlength: 1200 },
  requestedOutcome: {
    type: String,
    required: true,
    enum: ['reassess', 'review-context', 'clarify-process'],
  },
  status: { type: String, enum: ['submitted', 'under-review', 'resolved'], default: 'submitted' },
  submittedAt: { type: Date, required: true },
  slaDeadline: { type: Date, required: true },
}, { timestamps: true, versionKey: false });

appealSchema.index({ playerID: 1, submittedAt: -1, _id: -1 });

export default mongoose.model('Appeal', appealSchema);

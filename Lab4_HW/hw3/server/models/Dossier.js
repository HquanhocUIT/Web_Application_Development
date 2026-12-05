import mongoose from 'mongoose';

const dossierSchema = new mongoose.Schema({
  playerID: { type: String, required: true, unique: true, trim: true, maxlength: 80 },
  reference: { type: String, required: true, trim: true, maxlength: 40 },
  scenario: { type: String, required: true, trim: true, maxlength: 120 },
  sanctionHours: { type: Number, required: true, min: 0 },
  comparatorHours: { type: Number, required: true, min: 0 },
  evidenceAvailable: { type: Number, required: true, min: 0 },
  evidenceExpected: { type: Number, required: true, min: 0 },
  contextAvailable: { type: Number, required: true, min: 0 },
  contextExpected: { type: Number, required: true, min: 0 },
  evidenceItems: [{ type: String, trim: true, maxlength: 120 }],
}, { timestamps: true, versionKey: false });

export default mongoose.model('Dossier', dossierSchema);

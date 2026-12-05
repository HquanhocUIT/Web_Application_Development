import { dossierData } from '../src/dossierData.js';
import Dossier from './models/Dossier.js';

export async function seedDemoDossiers() {
  await Dossier.bulkWrite(dossierData.map((dossier) => ({
    updateOne: {
      filter: { playerID: dossier.playerID },
      update: { $setOnInsert: dossier },
      upsert: true,
    },
  })), { ordered: true });
}

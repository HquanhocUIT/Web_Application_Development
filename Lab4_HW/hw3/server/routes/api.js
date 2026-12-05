import { Router } from 'express';
import mongoose from 'mongoose';
import Appeal from '../models/Appeal.js';
import Dossier from '../models/Dossier.js';

const router = Router();

function serializeAppeal(appeal) {
  if (!appeal) return null;
  return {
    _id: String(appeal._id),
    dossierId: String(appeal.dossier),
    playerID: appeal.playerID,
    appealType: appeal.appealType,
    grounds: appeal.grounds,
    requestedOutcome: appeal.requestedOutcome,
    status: appeal.status,
    submittedAt: new Date(appeal.submittedAt).toISOString(),
    slaDeadline: new Date(appeal.slaDeadline).toISOString(),
  };
}

router.get('/health', (_request, response) => {
  response.json({ status: 'ok' });
});

router.get('/dossiers', async (_request, response, next) => {
  try {
    const dossiers = await Dossier.find().sort({ playerID: 1 }).lean();
    response.json({ dossiers });
  } catch (error) {
    next(error);
  }
});

router.get('/dossiers/:playerID/appeals/latest', async (request, response, next) => {
  try {
    const dossier = await Dossier.findOne({ playerID: request.params.playerID }).select('_id').lean();
    if (!dossier) return response.status(404).json({ error: 'Dossier was not found.' });

    const appeal = await Appeal.findOne({ dossier: dossier._id })
      .sort({ submittedAt: -1, _id: -1 })
      .lean();
    response.json({ appeal: serializeAppeal(appeal) });
  } catch (error) {
    next(error);
  }
});

router.get('/dossiers/:playerID', async (request, response, next) => {
  try {
    const dossier = await Dossier.findOne({ playerID: request.params.playerID }).lean();
    if (!dossier) return response.status(404).json({ error: 'Dossier was not found.' });
    response.json({ dossier });
  } catch (error) {
    next(error);
  }
});

router.post('/appeals', async (request, response, next) => {
  try {
    const { playerID, appealType, grounds, requestedOutcome } = request.body ?? {};
    const normalizedPlayerID = typeof playerID === 'string' ? playerID.trim() : '';
    const normalizedGrounds = typeof grounds === 'string' ? grounds.trim() : '';
    const validAppealTypes = ['penalty-review', 'evidence-context', 'process-review'];
    const validOutcomes = ['reassess', 'review-context', 'clarify-process'];

    if (!normalizedPlayerID || normalizedPlayerID.length > 80) {
      return response.status(400).json({ error: 'A valid playerID is required.' });
    }
    if (!validAppealTypes.includes(appealType)) {
      return response.status(400).json({ error: 'Choose a valid appeal category.' });
    }
    if (normalizedGrounds.length < 30 || normalizedGrounds.length > 1200) {
      return response.status(400).json({ error: 'Appeal grounds must contain 30 to 1,200 characters.' });
    }
    if (!validOutcomes.includes(requestedOutcome)) {
      return response.status(400).json({ error: 'Choose a valid requested outcome.' });
    }

    const dossier = await Dossier.findOne({ playerID: normalizedPlayerID }).select('_id playerID').lean();
    if (!dossier) return response.status(404).json({ error: 'Dossier was not found.' });

    const submittedAt = new Date();
    const configuredHours = Number(process.env.SLA_DURATION_HOURS);
    const slaDurationHours = Number.isFinite(configuredHours) && configuredHours > 0 ? configuredHours : 12;
    const appeal = await Appeal.create({
      dossier: dossier._id,
      playerID: dossier.playerID,
      appealType,
      grounds: normalizedGrounds,
      requestedOutcome,
      submittedAt,
      slaDeadline: new Date(submittedAt.getTime() + slaDurationHours * 60 * 60 * 1000),
    });

    response.status(201).json({ appeal: serializeAppeal(appeal.toObject()) });
  } catch (error) {
    next(error);
  }
});

router.get('/appeals/:appealId', async (request, response, next) => {
  try {
    if (!mongoose.isValidObjectId(request.params.appealId)) {
      return response.status(400).json({ error: 'A valid appeal ID is required.' });
    }

    const appeal = await Appeal.findById(request.params.appealId).lean();
    if (!appeal) return response.status(404).json({ error: 'Appeal was not found.' });
    response.json({ appeal: serializeAppeal(appeal) });
  } catch (error) {
    next(error);
  }
});

export default router;

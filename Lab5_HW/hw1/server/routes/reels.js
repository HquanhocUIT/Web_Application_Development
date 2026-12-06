import { createHash } from 'node:crypto';
import { Router } from 'express';
import mongoose from 'mongoose';
import { AppealSignature } from '../models/AppealSignature.js';
import { EvidenceReel } from '../models/EvidenceReel.js';

const router = Router();
const voterIdPattern = /^[\w-]{16,128}$/;

router.get('/', async (_request, response) => {
  const reels = await EvidenceReel.find().sort({ createdAt: 1, _id: 1 }).lean();
  response.json(reels);
});

router.patch('/:id/endorse', async (request, response) => {
  const { id } = request.params;
  const { voterId } = request.body ?? {};

  if (!mongoose.isValidObjectId(id)) {
    return response.status(400).json({ error: 'Invalid reel id.' });
  }
  if (typeof voterId !== 'string' || !voterIdPattern.test(voterId)) {
    return response.status(400).json({ error: 'A valid anonymous voterId is required.' });
  }

  const voterHash = createHash('sha256').update(voterId).digest('hex');
  const session = await mongoose.startSession();
  let updatedReel;

  try {
    await session.withTransaction(async () => {
      await AppealSignature.create([{ reelId: id, voterHash }], { session });
      updatedReel = await EvidenceReel.findByIdAndUpdate(
        id,
        { $inc: { endorseCount: 1 } },
        { new: true, runValidators: true, session },
      ).lean();

      if (!updatedReel) {
        const missingReelError = new Error('Evidence reel not found.');
        missingReelError.status = 404;
        throw missingReelError;
      }
    });
  } catch (error) {
    if (error?.code === 11000) {
      return response.status(409).json({ error: 'This voter has already endorsed this reel.' });
    }
    throw error;
  } finally {
    await session.endSession();
  }

  return response.json(updatedReel);
});

export { router as reelsRouter };

import { Router } from 'express';
import Profile from '../models/Profile.js';
import Swipe from '../models/Swipe.js';

const router = Router();
const allowedActions = new Set(['LIKE', 'DISLIKE', 'SWIPE_UP']);

router.get('/profiles', async (_request, response, next) => {
  try {
    const profiles = await Profile.find().lean();
    profiles.sort((first, second) => first.order - second.order);
    response.json({ profiles });
  } catch (error) {
    next(error);
  }
});

router.post('/swipe', async (request, response, next) => {
  try {
    const profileId = typeof request.body?.profileId === 'string'
      ? request.body.profileId.trim().toLowerCase()
      : '';
    const action = typeof request.body?.action === 'string'
      ? request.body.action.trim().toUpperCase()
      : '';

    if (!/^[a-z0-9-]+$/.test(profileId)) {
      return response.status(400).json({ error: 'A valid profileId is required.' });
    }
    if (!allowedActions.has(action)) {
      return response.status(400).json({ error: 'Action must be LIKE, DISLIKE, or SWIPE_UP.' });
    }

    const profile = await Profile.findOne({ slug: profileId }).select('_id').lean();
    if (!profile) {
      return response.status(404).json({ error: 'Profile was not found.' });
    }

    const swipe = await Swipe.create({ profile: profile._id, action });
    response.status(201).json({
      swipe: {
        id: swipe.id,
        profileId,
        action: swipe.action,
        createdAt: swipe.createdAt,
      },
    });
  } catch (error) {
    next(error);
  }
});

router.get('/swipe/history', async (_request, response, next) => {
  try {
    const records = await Swipe.find()
      .sort({ createdAt: 1, _id: 1 })
      .populate('profile', 'slug')
      .lean();

    const history = records.map((record) => ({
      id: String(record._id),
      profileId: record.profile?.slug ?? '',
      action: record.action,
      createdAt: record.createdAt,
    }));
    response.json({ history });
  } catch (error) {
    next(error);
  }
});

router.delete('/swipe/history/last', async (_request, response, next) => {
  try {
    const latestSwipe = await Swipe.findOne().sort({ createdAt: -1, _id: -1 });
    if (!latestSwipe) {
      return response.json({ removed: null });
    }

    await Swipe.deleteOne({ _id: latestSwipe._id });
    response.json({ removed: { id: String(latestSwipe._id) } });
  } catch (error) {
    next(error);
  }
});

export default router;

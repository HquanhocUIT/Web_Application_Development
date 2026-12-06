import { Router } from 'express';
import mongoose from 'mongoose';
import { Message } from '../models/Message.js';
import { Room } from '../models/Room.js';
import { verifyFirebaseToken } from '../middleware/verifyFirebaseToken.js';

const router = Router();
const roomSlugPattern = /^[a-z0-9-]{1,80}$/;
const controlCharacters = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g;

async function findRoom(roomId) {
  if (!roomSlugPattern.test(roomId)) return null;
  return Room.findOne({ slug: roomId }).lean();
}

function serializeMessage(message, roomSlug) {
  return {
    _id: String(message._id),
    roomId: roomSlug,
    text: message.text,
    senderName: message.senderName,
    senderUid: message.senderUid,
    createdAt: message.createdAt,
  };
}

router.use(verifyFirebaseToken);

router.get('/:roomId/messages', async (request, response) => {
  const room = await findRoom(request.params.roomId);
  if (!room) return response.status(404).json({ error: 'Room not found.' });

  const parsedLimit = Number.parseInt(request.query.limit, 10);
  const limit = Number.isInteger(parsedLimit) ? Math.min(Math.max(parsedLimit, 1), 100) : 50;
  const messages = await Message.find({ roomId: room._id })
    .sort({ createdAt: -1, _id: -1 })
    .limit(limit)
    .lean();

  return response.json({ roomId: room.slug, messages: messages.reverse().map((message) => serializeMessage(message, room.slug)) });
});

router.post('/:roomId/messages', async (request, response) => {
  const room = await findRoom(request.params.roomId);
  if (!room) return response.status(404).json({ error: 'Room not found.' });

  if (!request.body || typeof request.body !== 'object' || Array.isArray(request.body)) {
    return response.status(400).json({ error: 'Request body must be a JSON object.' });
  }
  if (Object.keys(request.body).some((key) => key !== 'text') || typeof request.body.text !== 'string') {
    return response.status(400).json({ error: 'Send only a text field containing the message.' });
  }

  const text = request.body.text.replace(controlCharacters, '').trim();
  if (!text || text.length > 1000) {
    return response.status(400).json({ error: 'Message text must contain 1 to 1000 characters.' });
  }

  const identityName = typeof request.user.name === 'string' ? request.user.name : '';
  const emailName = typeof request.user.email === 'string' ? request.user.email.split('@')[0] : '';
  const senderName = (identityName || emailName || 'Community member').replace(controlCharacters, '').trim().slice(0, 60) || 'Community member';
  const message = await Message.create({ roomId: room._id, text, senderUid: request.user.uid, senderName });
  return response.status(201).json({ message: serializeMessage(message, room.slug) });
});

router.param('roomId', (request, response, next, roomId) => {
  if (!roomSlugPattern.test(roomId)) {
    return response.status(400).json({ error: 'Invalid roomId.' });
  }
  if (mongoose.isValidObjectId(roomId)) {
    return response.status(400).json({ error: 'Use the room slug as roomId.' });
  }
  return next();
});

export { router as messagesRouter };

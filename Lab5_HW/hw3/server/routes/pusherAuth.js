import { Router } from 'express';
import { verifyFirebaseToken } from '../middleware/verifyFirebaseToken.js';

const roomSlugs = new Set(['community-appeal-hub', 'hen-ho-nhung-khong-yeu']);

export function createPusherAuthRouter(pusher) {
  const router = Router();
  router.post('/auth', verifyFirebaseToken, (request, response) => {
    const { socket_id: socketId, channel_name: channelName } = request.body ?? {};
    const allowedChannel = typeof channelName === 'string'
      && [...roomSlugs].some((slug) => channelName === `private-room-${slug}`);
    if (typeof socketId !== 'string' || !/^\d+\.\d+$/.test(socketId) || !allowedChannel) {
      return response.status(403).json({ error: 'This Pusher channel is not available.' });
    }
    return response.json(pusher.authorizeChannel(socketId, channelName));
  });
  return router;
}

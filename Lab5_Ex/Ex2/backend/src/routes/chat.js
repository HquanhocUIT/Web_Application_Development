import { Router } from 'express'
import {
  createListMessagesHandler,
  createListRoomsHandler,
  createPostMessageHandler,
  createPusherAuthHandler,
} from '../controllers/chatController.js'
import { createRequireFirebaseUser } from '../middleware/requireFirebaseUser.js'

export function createChatRouter({ Room, Message, firebaseAuth, pusher }) {
  const router = Router()
  const requireUser = createRequireFirebaseUser(firebaseAuth)

  router.use(requireUser)
  router.get('/rooms', createListRoomsHandler({ Room }))
  router.get('/rooms/:roomId/messages', createListMessagesHandler({ Room, Message }))
  router.post('/rooms/:roomId/messages', createPostMessageHandler({ Room, Message }))
  router.post('/pusher/auth', createPusherAuthHandler({ Room, pusher }))

  return router
}

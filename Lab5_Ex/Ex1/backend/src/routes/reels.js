import { Router } from 'express'
import mongoose from 'mongoose'
import Reel from '../models/Reel.js'
import { createEndorseReelHandler } from '../controllers/reelController.js'

const router = Router()

const isValidReelId = (id) => (
  typeof id === 'string'
  && /^[a-f\d]{24}$/i.test(id)
  && mongoose.Types.ObjectId.isValid(id)
)

router.patch('/:id/endorse', createEndorseReelHandler({
  Reel,
  isValidId: isValidReelId,
}))

export default router

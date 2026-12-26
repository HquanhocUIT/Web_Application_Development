import { Router, json, type RequestHandler } from 'express'
import { v2 as cloudinary } from 'cloudinary'
import { rateLimit } from 'express-rate-limit'
import { z } from 'zod'
import { verifyFirebaseToken } from '../middleware/verifyFirebaseToken.js'
import { cloudinaryConfigSchema, type CloudinaryConfig } from '../config.js'
import { signingSchema } from '../../shared/signing.js'

export function createCloudinarySignRouter(config: CloudinaryConfig, auth: RequestHandler = verifyFirebaseToken, now = Date.now) {
  const credentials = cloudinaryConfigSchema.parse(config)
  const router = Router()
  router.post('/sign-cloudinary', (_req, res, next) => { res.set('Cache-Control', 'no-store'); next() },
    auth, rateLimit({ windowMs: 60_000, limit: 20, standardHeaders: 'draft-8', legacyHeaders: false }), json({ limit: '1kb' }), (req, res) => {
      if (!z.object({}).strict().safeParse(req.body ?? {}).success) { res.status(400).json({ error: 'No signing overrides accepted.' }); return }
      try {
        const timestamp = Math.floor(now() / 1000)
        const folder = 'evidence-feed'
        const signature = cloudinary.utils.api_sign_request({ timestamp, folder }, credentials.apiSecret)
        res.json(signingSchema.parse({ signature, timestamp, folder, apiKey: credentials.apiKey, cloudName: credentials.cloudName, ttl: 3600 }))
      } catch { res.status(503).json({ error: 'Signing unavailable.' }) }
    })
  return router
}

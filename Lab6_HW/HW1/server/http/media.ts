import express, { type Express } from 'express'
import { rateLimit } from 'express-rate-limit'
import { signMediaSchema } from '../../shared/contracts.js'
import type { SigningService } from '../application/media.js'
import { actorUid, requireContentType } from './inputs.js'

export function registerMedia(app: Express, signing: SigningService): void {
  app.post('/api/v2/media/sign', rateLimit({
    windowMs: 60_000, limit: 30,
    keyGenerator: (_req, res) => actorUid(res),
    standardHeaders: 'draft-8', legacyHeaders: false,
    handler: (_req, res) => { res.status(429).json({ error: { code: 'RATE_LIMITED', message: 'Too many signing requests. Try again later.' } }) },
  }), requireContentType('application/json'), express.json({ limit: '4kb' }), async (req, res) => {
    const input = signMediaSchema.parse(req.body as unknown)
    res.status(201).json(await signing.sign(actorUid(res), input))
  })
}

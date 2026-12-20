import express, { type Express } from 'express'
import { rateLimit } from 'express-rate-limit'
import { pusherAuthSchema } from '../../shared/contracts.js'
import type { FeedRealtime } from '../application/realtime.js'
import { actorUid, requireContentType } from './inputs.js'

export function registerRealtime(app: Express, realtime: FeedRealtime): void {
  app.post('/api/v2/pusher/auth', rateLimit({
    windowMs: 60_000, limit: 120, keyGenerator: (_req, res) => actorUid(res),
    standardHeaders: 'draft-8', legacyHeaders: false,
    handler: (_req, res) => { res.status(429).json({ error: { code: 'RATE_LIMITED', message: 'Too many channel authorization requests.' } }) },
  }), requireContentType('application/json', 'application/x-www-form-urlencoded'),
  express.json({ limit: '4kb' }), express.urlencoded({ extended: false, limit: '4kb', parameterLimit: 5 }), async (req, res) => {
    res.json(await realtime.authorize(pusherAuthSchema.parse(req.body as unknown)))
  })
}

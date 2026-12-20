import express, { type Express } from 'express'
import { rateLimit } from 'express-rate-limit'
import { createPostSchema } from '../../shared/contracts.js'
import type { PostCreationService } from '../application/posts.js'
import { actorUid, requireContentType } from './inputs.js'

export function registerPostCreation(app: Express, creation: PostCreationService): void {
  app.post('/api/v2/posts', rateLimit({
    windowMs: 60_000, limit: 60, keyGenerator: (_req, res) => actorUid(res),
    standardHeaders: 'draft-8', legacyHeaders: false,
    handler: (_req, res) => { res.status(429).json({ error: { code: 'RATE_LIMITED', message: 'Too many post requests. Try again later.' } }) },
  }), requireContentType('application/json'), express.json({ limit: '32kb' }), async (req, res) => {
    const result = await creation.create(actorUid(res), createPostSchema.parse(req.body as unknown))
    res.status(result.created ? 201 : 200).json(result)
  })
}

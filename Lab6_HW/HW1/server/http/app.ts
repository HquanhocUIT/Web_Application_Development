import express, { type Express } from 'express'
import cors from 'cors'
import helmet from 'helmet'
import type { HealthResponse } from '../../shared/health.js'
import type { VerifyToken } from '../application/identity.js'
import { AppError } from '../domain/errors.js'
import { requireBearer } from './auth.js'
import { handleError } from './errors.js'
import type { PostCreationService, PostRepository } from '../application/posts.js'
import { registerPostReads } from './post-reads.js'
import type { SigningService } from '../application/media.js'
import { registerMedia } from './media.js'
import { registerPostCreation } from './post-create.js'
import type { FeedRealtime } from '../application/realtime.js'
import { registerRealtime } from './realtime.js'

export interface AppDependencies {
  verifyToken?: VerifyToken
  clientOrigin?: string
  registerRoutes?: (app: Express) => void
  posts?: PostRepository
  signing?: SigningService
  creation?: PostCreationService
  realtime?: FeedRealtime
}

export function createApp(deps: AppDependencies = {}) {
  const app = express()
  app.disable('x-powered-by')
  app.set('query parser', 'simple')
  app.use(helmet())
  app.use(cors({
    origin(origin, callback) {
      if (!origin || origin === (deps.clientOrigin ?? 'http://127.0.0.1:5173')) callback(null, true)
      else callback(new AppError(403, 'ORIGIN_FORBIDDEN', 'This origin is not allowed.'))
    },
    methods: ['GET', 'HEAD', 'POST', 'OPTIONS'],
    allowedHeaders: ['Authorization', 'Content-Type'],
    maxAge: 600,
  }))
  // Apply CORS first so allowed browser origins can read 401 responses as JSON.
  // Authentication still runs before every mutation parser and handler.
  app.use('/api/v2', (req, res, next) => {
    res.set('Cache-Control', 'no-store')
    if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) { next(); return }
    return requireBearer(deps.verifyToken ?? (async () => {
      throw new AppError(503, 'AUTH_UNAVAILABLE', 'Authentication is not configured.')
    }))(req, res, next)
  })
  app.get('/api/v2/health', (_req, res) => { res.json({ status: 'ok' } satisfies HealthResponse) })
  if (deps.posts) registerPostReads(app, deps.posts)
  if (deps.signing) registerMedia(app, deps.signing)
  if (deps.creation) registerPostCreation(app, deps.creation)
  if (deps.realtime) registerRealtime(app, deps.realtime)
  deps.registerRoutes?.(app)
  app.use((_req, _res, next) => { next(new AppError(404, 'NOT_FOUND', 'Resource not found.')) })
  app.use(handleError)
  return app
}

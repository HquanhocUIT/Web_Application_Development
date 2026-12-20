import express, { type Express } from 'express'
import cors from 'cors'
import helmet from 'helmet'
import type { HealthResponse } from '../../shared/health.js'
import type { VerifyToken } from '../application/identity.js'
import { AppError } from '../domain/errors.js'
import { requireBearer } from './auth.js'
import { handleError } from './errors.js'
import type { PostRepository } from '../application/posts.js'
import { registerPostReads } from './post-reads.js'
import type { SigningService } from '../application/media.js'
import { registerMedia } from './media.js'

export interface AppDependencies {
  verifyToken?: VerifyToken
  clientOrigin?: string
  registerRoutes?: (app: Express) => void
  posts?: PostRepository
  signing?: SigningService
}

export function createApp(deps: AppDependencies = {}) {
  const app = express()
  app.disable('x-powered-by')
  app.set('query parser', 'simple')
  app.use(helmet())
  app.use('/api/v2', (req, res, next) => {
    res.set('Cache-Control', 'no-store')
    if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) { next(); return }
    return requireBearer(deps.verifyToken ?? (async () => {
      throw new AppError(503, 'AUTH_UNAVAILABLE', 'Authentication is not configured.')
    }))(req, res, next)
  })
  app.use(cors({
    origin(origin, callback) {
      if (!origin || origin === (deps.clientOrigin ?? 'http://127.0.0.1:5173')) callback(null, true)
      else callback(new AppError(403, 'ORIGIN_FORBIDDEN', 'This origin is not allowed.'))
    },
    methods: ['GET', 'HEAD', 'POST', 'OPTIONS'],
    allowedHeaders: ['Authorization', 'Content-Type'],
    maxAge: 600,
  }))
  app.get('/api/v2/health', (_req, res) => { res.json({ status: 'ok' } satisfies HealthResponse) })
  if (deps.posts) registerPostReads(app, deps.posts)
  if (deps.signing) registerMedia(app, deps.signing)
  deps.registerRoutes?.(app)
  app.use((_req, _res, next) => { next(new AppError(404, 'NOT_FOUND', 'Resource not found.')) })
  app.use(handleError)
  return app
}

import express from 'express'
import helmet from 'helmet'
import type { ErrorRequestHandler, RequestHandler } from 'express'
import type { CloudinaryConfig } from './config.js'
import { createCloudinarySignRouter } from './routes/cloudinarySign.js'
export function createApp(config: CloudinaryConfig, auth?: RequestHandler, now?: () => number, staticDirectory = 'web-dist') {
  const app = express()
  app.disable('x-powered-by')
  app.use(helmet({ contentSecurityPolicy: { directives: {
    defaultSrc: ["'self'"], scriptSrc: ["'self'"], styleSrc: ["'self'"],
    imgSrc: ["'self'", 'blob:', 'https://res.cloudinary.com'],
    connectSrc: ["'self'", 'https://identitytoolkit.googleapis.com', 'https://securetoken.googleapis.com', 'https://api.cloudinary.com'],
    objectSrc: ["'none'"], frameAncestors: ["'none'"], formAction: ["'self'"], upgradeInsecureRequests: null,
  } } }))
  app.get('/health', (_req, res) => res.json({ status: 'ok' }))
  app.use(createCloudinarySignRouter(config, auth, now))
  app.use(express.static(staticDirectory, { setHeaders(res, path) { res.setHeader('Cache-Control', /[\\/]assets[\\/]/.test(path) ? 'public, max-age=31536000, immutable' : 'no-cache') } }))
  const errors: ErrorRequestHandler = (error: unknown, _req, res, next) => {
    if (res.headersSent) { next(error); return }
    const status = error && typeof error === 'object' && 'status' in error && error.status === 413 ? 413 : 400
    res.status(status).json({ error: 'Invalid request.' })
  }
  app.use(errors)
  return app
}

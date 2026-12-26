import express from 'express'
import helmet from 'helmet'
import compression from 'compression'
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import type { ErrorRequestHandler, RequestHandler } from 'express'
import type { CloudinaryConfig } from './config.js'
import { createCloudinarySignRouter } from './routes/cloudinarySign.js'
export function createApp(config: CloudinaryConfig, auth?: RequestHandler, now?: () => number, staticDirectory = 'web-dist') {
  const app = express()
  let hashes: string[] = []
  try {
    const html = readFileSync(join(staticDirectory, 'index.html'), 'utf8')
    hashes = [...html.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map((match) => `'sha256-${createHash('sha256').update(match[1] ?? '').digest('base64')}'`)
  } catch { /* API-only operation before a frontend build remains supported. */ }
  app.disable('x-powered-by')
  app.use(helmet({ contentSecurityPolicy: { directives: {
    defaultSrc: ["'self'"], scriptSrc: ["'self'"], styleSrc: ["'self'", ...hashes],
    imgSrc: ["'self'", 'blob:', 'https://res.cloudinary.com'],
    connectSrc: ["'self'", 'https://identitytoolkit.googleapis.com', 'https://securetoken.googleapis.com', 'https://api.cloudinary.com'],
    objectSrc: ["'none'"], frameAncestors: ["'none'"], formAction: ["'self'"], upgradeInsecureRequests: null,
  } } }))
  app.get('/health', (_req, res) => res.json({ status: 'ok' }))
  app.use(createCloudinarySignRouter(config, auth, now))
  app.use(compression(), express.static(staticDirectory, { setHeaders(res, path) { res.setHeader('Cache-Control', /[\\/]assets[\\/]/.test(path) ? 'public, max-age=31536000, immutable' : 'no-cache') } }))
  const errors: ErrorRequestHandler = (error: unknown, _req, res, next) => {
    if (res.headersSent) { next(error); return }
    const status = error && typeof error === 'object' && 'status' in error && error.status === 413 ? 413 : 400
    res.status(status).json({ error: 'Invalid request.' })
  }
  app.use(errors)
  return app
}

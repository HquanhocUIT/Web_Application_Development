import express from 'express'
import helmet from 'helmet'
import type { ErrorRequestHandler, RequestHandler } from 'express'
import type { CloudinaryConfig } from './config.js'
import { createCloudinarySignRouter } from './routes/cloudinarySign.js'
export function createApp(config: CloudinaryConfig, auth?: RequestHandler, now?: () => number) {
  const app = express()
  app.disable('x-powered-by')
  app.use(helmet())
  app.get('/health', (_req, res) => res.json({ status: 'ok' }))
  app.use(createCloudinarySignRouter(config, auth, now))
  const errors: ErrorRequestHandler = (error: unknown, _req, res, next) => {
    if (res.headersSent) { next(error); return }
    const status = error && typeof error === 'object' && 'status' in error && error.status === 413 ? 413 : 400
    res.status(status).json({ error: 'Invalid request.' })
  }
  app.use(errors)
  return app
}

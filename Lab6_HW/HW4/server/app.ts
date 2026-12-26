import express from 'express'
import helmet from 'helmet'
export function createApp() {
  const app = express()
  app.disable('x-powered-by')
  app.use(helmet())
  app.get('/health', (_req, res) => res.json({ status: 'ok' }))
  return app
}

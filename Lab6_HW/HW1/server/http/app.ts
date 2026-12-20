import express from 'express'
import type { HealthResponse } from '../../shared/health.js'

export function createApp() {
  const app = express()
  app.disable('x-powered-by')
  app.get('/api/v2/health', (_req, res) => { res.json({ status: 'ok' } satisfies HealthResponse) })
  return app
}

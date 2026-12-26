import { applicationDefault, initializeApp } from 'firebase-admin/app'
import { z } from 'zod'
import { createApp } from './app.js'
import { readCloudinaryConfig } from './config.js'
try {
  const config = readCloudinaryConfig(process.env)
  const projectId = z.string().regex(/^[a-z][a-z0-9-]{4,62}$/).parse(process.env.FIREBASE_PROJECT_ID)
  const port = z.coerce.number().int().min(1).max(65535).default(3004).parse(process.env.PORT)
  initializeApp({ credential: applicationDefault(), projectId })
  createApp(config).listen(port, '127.0.0.1')
} catch {
  process.stderr.write('Startup configuration invalid; check server environment and credentials.\n')
  process.exitCode = 1
}

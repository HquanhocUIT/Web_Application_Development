import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import type { Server } from 'node:http'
import { Agent } from 'node:https'
import mongoose, { type Connection } from 'mongoose'
import { applicationDefault, deleteApp, initializeApp, type App } from 'firebase-admin/app'
import { getAuth } from 'firebase-admin/auth'
import { S3Client } from '@aws-sdk/client-s3'
import Pusher from 'pusher'
import { readConfig } from './config.js'
import { createApp } from './http/app.js'
import { createModels } from './infrastructure/models.js'
import { createPostRepository, preparePostModels } from './infrastructure/post-repository.js'
import { createUploadRepository } from './infrastructure/uploads.js'
import { createS3Storage } from './infrastructure/s3.js'
import { createFirebaseVerifier } from './infrastructure/firebase.js'
import { createSigningService } from './application/media.js'
import { createPostCreationService } from './application/posts.js'
import { createPusherGateway } from './infrastructure/pusher.js'
import { drainAndClose } from './http/shutdown.js'

export async function main(): Promise<void> {
  let connection: Connection | undefined
  let firebase: App | undefined
  let s3: S3Client | undefined
  let server: Server | undefined
  let pusherAgent: Agent | undefined
  let closing = false
  async function close() {
    if (closing) return
    closing = true
    await drainAndClose(server, async () => {
      s3?.destroy()
      pusherAgent?.destroy()
      await connection?.close()
      if (firebase) await deleteApp(firebase)
    })
  }
  try {
    const config = readConfig(process.env)
    connection = mongoose.createConnection(config.MONGODB_URI, { serverSelectionTimeoutMS: 10_000, readConcern: { level: 'majority' } })
    await connection.asPromise()
    const models = createModels(connection)
    await preparePostModels(models)
    const uploads = await createUploadRepository(connection)
    firebase = initializeApp({ credential: applicationDefault(), projectId: config.FIREBASE_PROJECT_ID })
    s3 = new S3Client({ region: config.AWS_REGION })
    const storage = createS3Storage(s3, config.S3_BUCKET, config.CDN_BASE_URL)
    const posts = createPostRepository(connection, models)
    pusherAgent = new Agent({ keepAlive: true, maxSockets: 10 })
    const realtime = createPusherGateway(new Pusher({
      appId: config.PUSHER_APP_ID, key: config.PUSHER_KEY, secret: config.PUSHER_SECRET,
      cluster: config.PUSHER_CLUSTER, useTLS: true, timeout: 5000, agent: pusherAgent,
    }))
    const app = createApp({
      verifyToken: createFirebaseVerifier(getAuth(firebase)), clientOrigin: config.CLIENT_ORIGIN, posts,
      signing: createSigningService(uploads, storage), creation: createPostCreationService(posts, uploads, storage, realtime), realtime,
    })
    await new Promise<void>((resolveListen, reject) => {
      server = app.listen(config.PORT, config.HOST, () => resolveListen())
      server.once('error', reject)
      server.requestTimeout = 30_000
      server.headersTimeout = 15_000
    })
    console.info(`HW1 API listening on ${config.HOST}:${config.PORT}`)
    for (const signal of ['SIGINT', 'SIGTERM'] as const) process.once(signal, () => {
      void close().catch(() => { console.error('HW1 shutdown failed.'); process.exitCode = 1 })
    })
  } catch {
    console.error('HW1 startup failed. Check server configuration and service availability.')
    process.exitCode = 1
    await close()
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) await main()

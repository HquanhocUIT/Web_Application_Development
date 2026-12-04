import 'dotenv/config'
import mongoose from 'mongoose'
import Message from './models/Message.js'
import Room from './models/Room.js'
import { connectDatabase } from './config/database.js'
import { getFirebaseAuth } from './config/firebase.js'
import { createPusherClient } from './config/pusher.js'
import { createApp } from './app.js'

const port = Number(process.env.PORT ?? 3000)

try {
  await connectDatabase(process.env.MONGODB_URI)
  const app = createApp({
    Room,
    Message,
    firebaseAuth: getFirebaseAuth(),
    pusher: createPusherClient(),
  })
  const server = app.listen(port, () => {
    console.info(`Chat API listening on http://localhost:${port}`)
  })

  for (const signal of ['SIGINT', 'SIGTERM']) {
    process.once(signal, () => {
      server.close(async (error) => {
        if (error) process.exitCode = 1
        await mongoose.disconnect()
      })
    })
  }
} catch (error) {
  console.error('Failed to start the chat API.', error)
  process.exitCode = 1
}

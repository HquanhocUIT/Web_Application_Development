import 'dotenv/config'
import mongoose from 'mongoose'
import app from './app.js'
import { connectDatabase } from './config/database.js'

const port = Number(process.env.PORT ?? 3000)

async function startServer() {
  try {
    await connectDatabase(process.env.MONGODB_URI)

    const server = app.listen(port, () => {
      console.info(`API listening on http://localhost:${port}`)
    })

    async function shutdown(signal) {
      console.info(`${signal} received. Closing API server.`)
      server.close(async (error) => {
        if (error) {
          console.error('Failed to close the API server cleanly.', error)
          process.exitCode = 1
        }

        await mongoose.disconnect()
      })
    }

    process.once('SIGINT', () => shutdown('SIGINT'))
    process.once('SIGTERM', () => shutdown('SIGTERM'))
  } catch (error) {
    console.error('Failed to start API server.', error)
    process.exitCode = 1
  }
}

startServer()

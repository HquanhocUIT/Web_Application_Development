import 'dotenv/config'
import app from './app.js'
import { connectDatabase } from './config/database.js'

const port = Number(process.env.PORT ?? 3000)

try {
  await connectDatabase(process.env.MONGODB_URI)
  const server = app.listen(port, () => {
    console.info(`Chat API listening on http://localhost:${port}`)
  })

  for (const signal of ['SIGINT', 'SIGTERM']) {
    process.once(signal, () => {
      server.close(async (error) => {
        if (error) process.exitCode = 1
        const { default: mongoose } = await import('mongoose')
        await mongoose.disconnect()
      })
    })
  }
} catch (error) {
  console.error('Failed to start the chat API.', error)
  process.exitCode = 1
}

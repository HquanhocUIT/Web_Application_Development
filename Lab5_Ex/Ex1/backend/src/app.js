import express from 'express'
import mongoose from 'mongoose'
import reelsRouter from './routes/reels.js'

const app = express()

app.disable('x-powered-by')
app.use(express.json())

app.get('/api/health', (_request, response) => {
  response.json({
    status: 'ok',
    database: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
  })
})

app.use('/api/v2/reels', reelsRouter)

app.use((_request, response) => {
  response.status(404).json({ error: 'Route not found' })
})

app.use((error, _request, response, _next) => {
  console.error(error)
  response.status(error.status ?? 500).json({ error: 'Internal server error' })
})

export default app

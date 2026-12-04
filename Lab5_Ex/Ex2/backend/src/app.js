import express from 'express'

const app = express()

app.disable('x-powered-by')
app.use(express.json({ limit: '16kb' }))
app.use(express.urlencoded({ extended: false }))

app.get('/api/health', (_request, response) => {
  response.json({ status: 'ok' })
})

app.use((_request, response) => {
  response.status(404).json({ error: 'Route not found' })
})

app.use((error, _request, response, _next) => {
  console.error(error)
  response.status(error.status ?? 500).json({
    error: error.status ? error.message : 'Internal server error',
  })
})

export default app

import type { ErrorRequestHandler } from 'express'
import { z } from 'zod'
import { $ZodError } from 'zod/v4/core'
import { AppError } from '../domain/errors.js'

const parserError = z.object({ type: z.string() })
export const handleError: ErrorRequestHandler = (error: unknown, _req, res, next) => {
  if (res.headersSent) { next(error); return }
  res.set('Cache-Control', 'no-store')
  if (error instanceof AppError) {
    if (error.status === 401) res.set('WWW-Authenticate', 'Bearer')
    res.status(error.status).json({ error: { code: error.code, message: error.message } })
    return
  }
  if (error instanceof $ZodError) {
    res.status(400).json({ error: { code: 'VALIDATION_ERROR', message: 'Invalid input.' } })
    return
  }
  const parsed = parserError.safeParse(error)
  if (parsed.success) {
    if (['entity.too.large', 'parameters.too.many'].includes(parsed.data.type)) {
      res.status(413).json({ error: { code: 'PAYLOAD_TOO_LARGE', message: 'Request body is too large.' } })
      return
    }
    if (parsed.data.type === 'entity.parse.failed') {
      res.status(400).json({ error: { code: 'INVALID_JSON', message: 'Invalid JSON.' } })
      return
    }
    if (['charset.unsupported', 'encoding.unsupported'].includes(parsed.data.type)) {
      res.status(415).json({ error: { code: 'UNSUPPORTED_ENCODING', message: 'Unsupported request encoding.' } })
      return
    }
  }
  res.status(500).json({ error: { code: 'INTERNAL_ERROR', message: 'Unable to process this request.' } })
}

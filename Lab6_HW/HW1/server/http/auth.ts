import type { RequestHandler } from 'express'
import type { VerifyToken } from '../application/identity.js'
import { AppError } from '../domain/errors.js'

export function requireBearer(verifyToken: VerifyToken): RequestHandler {
  return async (req, res, next) => {
    const authorization = req.get('Authorization') ?? ''
    const match = authorization.length <= 8192 ? /^Bearer ([^\s,]+)$/i.exec(authorization) : null
    const token = match?.[1]
    if (!token) throw new AppError(401, 'UNAUTHORIZED', 'A valid Firebase Bearer token is required.')
    res.locals.actor = await verifyToken(token)
    next()
  }
}

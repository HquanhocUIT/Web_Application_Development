import type { RequestHandler, Response } from 'express'
import { z } from 'zod'
import { AppError } from '../domain/errors.js'

const actorSchema = z.strictObject({ uid: z.string().min(1).max(128) })
export function actorUid(res: Response): string { return actorSchema.parse(res.locals.actor as unknown).uid }
export function requireContentType(...types: string[]): RequestHandler {
  return (req, _res, next) => {
    if (!req.is(types)) throw new AppError(415, 'UNSUPPORTED_CONTENT_TYPE', 'Unsupported Content-Type.')
    next()
  }
}

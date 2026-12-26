import type { RequestHandler } from 'express'
import { getAuth } from 'firebase-admin/auth'
import { z } from 'zod'

export type VerifyToken = (token: string) => Promise<unknown>
const identity = z.object({ uid: z.string().min(1).max(128) })
const invalid = new Set(['auth/argument-error', 'auth/invalid-argument', 'auth/invalid-id-token', 'auth/id-token-expired', 'auth/id-token-revoked', 'auth/user-disabled', 'auth/user-not-found'])

// Adapted from HW1 infrastructure/firebase and http/auth; Lab5 named middleware.
export function createVerifyFirebaseToken(verify: VerifyToken): RequestHandler {
  return async (req, res, next) => {
    const header = req.get('authorization') ?? ''
    const token = header.length <= 8192 ? /^Bearer ([^\s,]+)$/i.exec(header)?.[1] : undefined
    if (!token) { res.status(401).json({ error: 'A valid Firebase Bearer token is required.' }); return }
    try {
      const parsed = identity.safeParse(await verify(token))
      if (!parsed.success) { res.status(401).json({ error: 'Invalid identity.' }); return }
      res.locals.actor = parsed.data
      next()
    } catch (error) {
      const parsed = z.object({ code: z.string() }).safeParse(error)
      const status = parsed.success && invalid.has(parsed.data.code) ? 401 : 503
      res.status(status).json({ error: status === 401 ? 'Invalid or expired Firebase token.' : 'Authentication unavailable.' })
    }
  }
}
export const verifyFirebaseToken = createVerifyFirebaseToken((token) => getAuth().verifyIdToken(token, true))

import { z } from 'zod'
import type { VerifyToken } from '../application/identity.js'
import { AppError } from '../domain/errors.js'

interface FirebaseVerifier {
  verifyIdToken(token: string, checkRevoked: boolean): Promise<{ uid: string }>
}
const identitySchema = z.object({ uid: z.string().min(1).max(128) })
const sdkErrorSchema = z.object({ code: z.string() })
const invalidTokenCodes = new Set([
  'auth/argument-error', 'auth/invalid-argument', 'auth/invalid-id-token', 'auth/id-token-expired',
  'auth/id-token-revoked', 'auth/user-disabled', 'auth/user-not-found',
])

// Adapted from Lab6_Ex/Ex1: distinguish invalid credentials from service outages.
export function createFirebaseVerifier(auth: FirebaseVerifier): VerifyToken {
  return async (token) => {
    try {
      return identitySchema.parse(await auth.verifyIdToken(token, true))
    } catch (error) {
      const sdkError = sdkErrorSchema.safeParse(error)
      if (sdkError.success && invalidTokenCodes.has(sdkError.data.code)) {
        throw new AppError(401, 'UNAUTHORIZED', 'A valid Firebase Bearer token is required.')
      }
      throw new AppError(503, 'AUTH_UNAVAILABLE', 'Authentication is temporarily unavailable.')
    }
  }
}

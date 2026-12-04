export function createRequireFirebaseUser(firebaseAuth) {
  return async function requireFirebaseUser(request, response, next) {
    const authorization = request.get('authorization') ?? ''
    const match = authorization.match(/^Bearer\s+(.+)$/i)

    if (!match) {
      return response.status(401).json({ error: 'Authentication required.' })
    }

    try {
      request.user = await firebaseAuth.verifyIdToken(match[1])
      return next()
    } catch {
      return response.status(401).json({ error: 'Invalid or expired Firebase token.' })
    }
  }
}

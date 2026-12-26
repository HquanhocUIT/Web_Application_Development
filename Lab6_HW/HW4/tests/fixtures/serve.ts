import { createApp } from '../../server/app.js'
import { createVerifyFirebaseToken } from '../../server/middleware/verifyFirebaseToken.js'
import { fixtureToken } from './token.js'
export function serve(port = 4188, directory = 'verification-dist') {
  const app = createApp({ cloudName: 'synthetic', apiKey: '123456', apiSecret: 'synthetic-server-only-canary' }, createVerifyFirebaseToken(async (token) => {
    if (token !== fixtureToken) throw { code: 'auth/invalid-id-token' }
    return { uid: 'fixture-user' }
  }), Date.now, directory)
  return app.listen(port, '127.0.0.1')
}
if (process.argv[1]?.replaceAll('\\', '/').endsWith('/fixtures/serve.ts')) serve()

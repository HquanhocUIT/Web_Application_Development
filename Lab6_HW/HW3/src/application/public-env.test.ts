import { expect, test } from 'vitest'
import { assertPublicEnvironment } from './public-env'

test('privileged VITE names fail before Vite can embed their values', () => {
  for (const name of ['VITE_PROVIDER_SECRET', 'VITE_SENTRY_AUTH_TOKEN', 'VITE_PRIVATE_KEY', 'VITE_PASSWORD']) {
    expect(() => assertPublicEnvironment({ [name]: 'synthetic-canary' })).toThrow(name)
  }
  expect(() => assertPublicEnvironment({ VITE_SENTRY_DSN: 'public project identifier', SENTRY_AUTH_TOKEN: 'server-only synthetic' })).not.toThrow()
})

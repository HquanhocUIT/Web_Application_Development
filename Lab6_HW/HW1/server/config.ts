import { z } from 'zod'
import { httpsUrlSchema } from '../shared/contracts.js'

const originSchema = z.string().url().refine((value) => {
  try {
    const url = new URL(value)
    return url.origin === value && (url.protocol === 'https:' || (url.protocol === 'http:' && ['127.0.0.1', 'localhost', '[::1]'].includes(url.hostname)))
  } catch { return false }
}, 'Use an exact HTTPS origin or a local HTTP origin.')
const runtimeSchema = z.object({
  PORT: z.string().regex(/^[1-9]\d{0,4}$/).transform(Number).pipe(z.number().int().max(65535)).default(4001),
  HOST: z.string().min(1).max(253).default('127.0.0.1'),
  CLIENT_ORIGIN: originSchema,
  MONGODB_URI: z.string().min(1).max(4096).refine((value) => /^mongodb(?:\+srv)?:\/\/\S+$/.test(value)),
  FIREBASE_PROJECT_ID: z.string().min(1).max(128),
  // No implicit emulator trust. HTTP tests explicitly inject a verifier instead.
  FIREBASE_AUTH_EMULATOR_HOST: z.undefined().optional(),
  AWS_REGION: z.string().min(1).max(64).regex(/^[a-z0-9-]+$/),
  S3_BUCKET: z.string().min(3).max(63).regex(/^[a-z0-9][a-z0-9.-]+[a-z0-9]$/),
  CDN_BASE_URL: httpsUrlSchema.check(z.refine((value) => {
    try { return !new URL(value).search } catch { return false }
  })),
  PUSHER_APP_ID: z.string().min(1).max(128),
  PUSHER_KEY: z.string().min(1).max(128),
  PUSHER_SECRET: z.string().min(1).max(256),
  PUSHER_CLUSTER: z.string().min(1).max(64).regex(/^[a-z0-9-]+$/),
})
export type RuntimeConfig = z.infer<typeof runtimeSchema>
export function readConfig(env: NodeJS.ProcessEnv): RuntimeConfig { return runtimeSchema.parse(env) }

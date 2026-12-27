import { z } from 'zod'

const optionalText = (schema: z.ZodType<string>) => z.preprocess((v) => v === '' ? undefined : v, schema.optional())
const monitoringSchema = z.object({
  dsn: optionalText(z.url().refine((raw) => {
    const url = new URL(raw)
    return url.protocol === 'https:' && !!url.username && !url.password && /^\/\d+$/.test(url.pathname) && !url.search && !url.hash
  }, 'Use a public HTTPS project DSN without a private token.')),
  tunnel: optionalText(z.literal('/monitoring/envelope')),
  environment: z.enum(['development', 'production', 'verification', 'test']).default('production'),
  release: z.string().regex(/^[a-zA-Z0-9_./-]{1,100}$/).default('local-unreleased'),
  sampleRate: z.coerce.number().pipe(z.literal(1)).default(1),
  traceApiOrigin: optionalText(z.enum(['https://api.s3t-lab6.uit.edu.vn', 'https://api.s3t-lab6.uit.edu.vn/']).transform(() => 'https://api.s3t-lab6.uit.edu.vn')),
})
export type MonitoringConfig = z.infer<typeof monitoringSchema>
export function readMonitoringConfig(env: Record<string, unknown>): MonitoringConfig {
  return monitoringSchema.parse({ dsn: env.VITE_SENTRY_DSN, tunnel: env.VITE_SENTRY_TUNNEL,
    environment: env.VITE_SENTRY_ENVIRONMENT, release: env.VITE_RELEASE, sampleRate: env.VITE_SENTRY_TRACES_SAMPLE_RATE, traceApiOrigin: env.VITE_TRACE_API_ORIGIN })
}

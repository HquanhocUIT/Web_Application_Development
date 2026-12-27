import { z } from 'zod'

const configSchema = z.object({
  mode: z.enum(['demo', 'live']).default('demo'),
  refreshMs: z.coerce.number().int().min(10_000).max(300_000).default(30_000),
})

export type AppConfig = z.infer<typeof configSchema>
export function readConfig(env: Record<string, unknown>): AppConfig {
  return configSchema.parse({ mode: env.VITE_DATA_MODE, refreshMs: env.VITE_REFRESH_MS })
}

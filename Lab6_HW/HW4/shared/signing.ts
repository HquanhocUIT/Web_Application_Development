import * as z from 'zod/mini'
export const signingSchema = z.strictObject({
  signature: z.string().check(z.regex(/^(?:[a-f0-9]{40}|[a-f0-9]{64})$/)),
  timestamp: z.int().check(z.positive()), folder: z.literal('evidence-feed'),
  apiKey: z.string().check(z.regex(/^\d{1,100}$/)), cloudName: z.string().check(z.regex(/^[a-zA-Z0-9_-]{1,100}$/)), ttl: z.literal(3600),
})
export type Signing = z.infer<typeof signingSchema>

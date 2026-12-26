import { z } from 'zod'
export const signingSchema = z.object({
  signature: z.string().regex(/^(?:[a-f0-9]{40}|[a-f0-9]{64})$/),
  timestamp: z.number().int().positive(), folder: z.literal('evidence-feed'),
  apiKey: z.string().regex(/^\d{1,100}$/), cloudName: z.string().regex(/^[a-zA-Z0-9_-]{1,100}$/), ttl: z.literal(3600),
}).strict()
export type Signing = z.infer<typeof signingSchema>

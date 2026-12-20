import type { z } from 'zod'
import type { pusherAuthSchema } from '../../shared/contracts.js'
import type { PostPublisher } from './posts.js'

export type ChannelAuthInput = z.infer<typeof pusherAuthSchema>
export interface FeedRealtime extends PostPublisher {
  authorize(input: ChannelAuthInput): Promise<{ auth: string }>
}

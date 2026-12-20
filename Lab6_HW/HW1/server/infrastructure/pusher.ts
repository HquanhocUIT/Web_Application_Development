import { z } from 'zod'
import { FEED_CHANNEL, postEventSchema, type PostEvent } from '../../shared/contracts.js'
import type { FeedRealtime } from '../application/realtime.js'
import { AppError } from '../domain/errors.js'

interface PusherTransport {
  trigger(channel: string, event: string, data: PostEvent): Promise<unknown>
  authorizeChannel(socketId: string, channel: string): { auth: string }
}
const authorizationSchema = z.strictObject({ auth: z.string().min(1).max(2048) })

// Adapted from Lab5_HW/hw3: only the one authorized private community channel.
export function createPusherGateway(client: PusherTransport): FeedRealtime {
  return {
    async authorize({ socket_id, channel_name }) {
      if (channel_name !== FEED_CHANNEL) throw new AppError(403, 'CHANNEL_FORBIDDEN', 'This channel is not available.')
      try {
        return authorizationSchema.parse(client.authorizeChannel(socket_id, channel_name))
      } catch {
        throw new AppError(503, 'REALTIME_UNAVAILABLE', 'Realtime authorization is temporarily unavailable.')
      }
    },
    async publish(event) {
      const validated = postEventSchema.parse(event)
      try {
        await client.trigger(FEED_CHANNEL, 'post.created', validated)
      } catch {
        throw new AppError(503, 'REALTIME_UNAVAILABLE', 'Realtime publication is temporarily unavailable.')
      }
    },
  }
}

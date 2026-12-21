import type Pusher from 'pusher-js'
import * as z from 'zod/mini'
import { FEED_CHANNEL, pusherAuthSchema } from '../../shared/contracts.js'
import { apiOrigin } from '../upload/api.js'
import type { ConnectRealtime } from './sync.js'

type Handler = (value: unknown) => void
interface Dispatcher { bind(event: string, handler: Handler): unknown; unbind(event: string, handler: Handler): unknown }
export interface PusherClient {
  connection: Dispatcher; subscribe(channel: string): Dispatcher
  unsubscribe(channel: string): void; disconnect(): void
}
type Options = ConstructorParameters<typeof Pusher>[1]
export type LoadPusher = () => Promise<(key: string, options: Options) => PusherClient>
const loadPusher: LoadPusher = async () => {
  const { default: Client } = await import('pusher-js')
  return (key, options) => new Client(key, options)
}
const configSchema = z.strictObject({ key: z.string().check(z.minLength(1), z.maxLength(256), z.regex(/^[a-zA-Z0-9]+$/)), cluster: z.string().check(z.minLength(2), z.maxLength(20), z.regex(/^[a-z0-9]+$/)) })
const authorizationSchema = z.strictObject({ auth: z.string().check(z.minLength(1), z.maxLength(2048)) })

// Auth-aware local lease adapted from Lab5 HW3; one owning feed per signed-in session.
export function createPusherConnector({ key, cluster, baseUrl = '', loadClient = loadPusher, fetcher = fetch }: {
  key?: string; cluster?: string; baseUrl?: string; loadClient?: LoadPusher; fetcher?: typeof fetch
}): ConnectRealtime {
  return async ({ uid, getToken, signal, onNotification, onState }) => {
    if (!key && !cluster) return null
    const config = configSchema.parse({ key, cluster })
    const base = apiOrigin(baseUrl)
    const makeClient = await loadClient()
    if (signal.aborted) return null
    const scope = new AbortController()
    let disposed = false
    async function authorize(socketId: string, channelName: string) {
      const body = pusherAuthSchema.parse({ socket_id: socketId, channel_name: channelName })
      if (body.channel_name !== FEED_CHANNEL) throw new Error('Unsupported channel.')
      const requestSignal = AbortSignal.any([scope.signal, signal, AbortSignal.timeout(10_000)])
      for (const force of [false, true]) {
        requestSignal.throwIfAborted()
        const token = await getToken(force, uid)
        requestSignal.throwIfAborted()
        const response = await fetcher(`${base}/api/v2/pusher/auth`, { method: 'POST',
          headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
          body: JSON.stringify(body), signal: requestSignal, credentials: 'omit', redirect: 'error', cache: 'no-store',
        })
        if (response.status === 401 && !force) { await response.body?.cancel(); continue }
        if (!response.ok) throw new Error('Realtime authorization failed.')
        const result = authorizationSchema.parse(await response.json())
        requestSignal.throwIfAborted()
        return result
      }
      throw new Error('Realtime authorization failed.')
    }
    const client = makeClient(config.key, { cluster: config.cluster, forceTLS: true,
      channelAuthorization: { customHandler(params, callback) {
        void authorize(params.socketId, params.channelName).then((result) => {
          if (!disposed && !signal.aborted) callback(null, result)
        }).catch(() => { if (!disposed && !signal.aborted) { onState('error'); callback(new Error('Realtime authorization failed.'), null) } })
      } },
    })
    const channel = client.subscribe(FEED_CHANNEL)
    const changed: Handler = (value) => {
      const parsed = z.object({ current: z.string() }).safeParse(value)
      if (parsed.success && parsed.data.current !== 'connected') onState('disconnected')
    }
    const subscribed: Handler = () => onState('connected')
    const failed: Handler = () => onState('error')
    channel.bind('post.created', onNotification)
    channel.bind('pusher:subscription_succeeded', subscribed)
    channel.bind('pusher:subscription_error', failed)
    client.connection.bind('state_change', changed)
    client.connection.bind('error', failed)
    const dispose = () => {
      if (disposed) return
      disposed = true; scope.abort(); signal.removeEventListener('abort', dispose)
      channel.unbind('post.created', onNotification)
      channel.unbind('pusher:subscription_succeeded', subscribed)
      channel.unbind('pusher:subscription_error', failed)
      client.connection.unbind('state_change', changed)
      client.connection.unbind('error', failed)
      client.unsubscribe(FEED_CHANNEL)
      // The SDK defers WebSocket sends; let its queued unsubscribe run before closing.
      setTimeout(() => client.disconnect(), 0)
    }
    signal.addEventListener('abort', dispose, { once: true })
    if (signal.aborted) dispose()
    return { dispose }
  }
}
export const connectPusher: ConnectRealtime = (options) => createPusherConnector({ key: import.meta.env.VITE_PUSHER_KEY, cluster: import.meta.env.VITE_PUSHER_CLUSTER, baseUrl: import.meta.env.VITE_API_BASE_URL ?? '' })(options)

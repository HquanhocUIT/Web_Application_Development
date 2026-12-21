import { expect, test, vi } from 'vitest'
import { FEED_CHANNEL } from '../../shared/contracts.js'
import { createPusherConnector, type LoadPusher, type PusherClient } from './pusher.js'
import type { RealtimeOptions } from './sync.js'

function fixture() {
  function dispatcher() {
    const handlers = new Map<string, (value: unknown) => void>()
    return { handlers, bind: vi.fn((name: string, handler: (value: unknown) => void) => { handlers.set(name, handler) }), unbind: vi.fn((name: string) => { handlers.delete(name) }) }
  }
  const channel = dispatcher(); const connection = dispatcher()
  const client: PusherClient = { connection, subscribe: vi.fn(() => channel), unsubscribe: vi.fn(), disconnect: vi.fn() }
  const make = vi.fn<Awaited<ReturnType<LoadPusher>>>(() => client)
  const options: RealtimeOptions = { uid: 'member', getToken: vi.fn(async (force) => force ? 'test-refreshed-token' : 'test-token'), signal: new AbortController().signal, onNotification: vi.fn(), onState: vi.fn() }
  const connector = (fetcher: typeof fetch) => createPusherConnector({ key: 'fixturekey', cluster: 'ap1', loadClient: async () => make, fetcher })
  function authorize() {
    const config = make.mock.calls[0]?.[1].channelAuthorization
    if (!config || !('customHandler' in config)) throw new Error('Missing custom auth')
    return config.customHandler
  }
  return { channel, connection, client, make, options, connector, authorize }
}

test('private authorization uses current/forced Firebase tokens and bounded native API requests; lifecycle fully unbinds', async () => {
  const run = fixture()
  const fetcher = vi.fn<typeof fetch>().mockResolvedValueOnce(new Response('{}', { status: 401 })).mockResolvedValue(new Response(JSON.stringify({ auth: 'test-only-authorization-result' })))
  const lease = await run.connector(fetcher)(run.options)
  const callback = vi.fn()
  run.authorize()({ socketId: '123.456', channelName: FEED_CHANNEL }, callback)
  await vi.waitFor(() => expect(callback).toHaveBeenCalledWith(null, { auth: 'test-only-authorization-result' }))
  expect(run.options.getToken).toHaveBeenNthCalledWith(1, false, 'member')
  expect(run.options.getToken).toHaveBeenNthCalledWith(2, true, 'member')
  expect(fetcher).toHaveBeenNthCalledWith(2, '/api/v2/pusher/auth', expect.objectContaining({ credentials: 'omit', redirect: 'error', headers: { Authorization: 'Bearer test-refreshed-token', 'Content-Type': 'application/json' }, body: JSON.stringify({ socket_id: '123.456', channel_name: FEED_CHANNEL }) }))
  expect(run.make.mock.calls[0]?.[1].forceTLS).toBe(true)
  run.channel.handlers.get('pusher:subscription_succeeded')?.({})
  expect(run.options.onState).toHaveBeenCalledWith('connected')
  run.channel.handlers.get('post.created')?.({ notification: true })
  expect(run.options.onNotification).toHaveBeenCalledWith({ notification: true })
  lease?.dispose(); lease?.dispose()
  expect(run.channel.handlers.size + run.connection.handlers.size).toBe(0)
  expect(run.client.unsubscribe).toHaveBeenCalledExactlyOnceWith(FEED_CHANNEL)
  await vi.waitFor(() => expect(run.client.disconnect).toHaveBeenCalledOnce())
})

test('cleanup aborts pending auth and blocks late callbacks, including late SDK acquisition', async () => {
  const run = fixture()
  const abort = new AbortController()
  let complete!: (response: Response) => void
  const fetcher = vi.fn<typeof fetch>(() => new Promise((done) => { complete = done }))
  const lease = await run.connector(fetcher)({ ...run.options, signal: abort.signal })
  const callback = vi.fn()
  run.authorize()({ socketId: '123.456', channelName: FEED_CHANNEL }, callback)
  await vi.waitFor(() => expect(fetcher).toHaveBeenCalledOnce())
  abort.abort(); lease?.dispose()
  expect(fetcher.mock.calls[0]?.[1]?.signal?.aborted).toBe(true)
  complete(new Response(JSON.stringify({ auth: 'test-only-late-result' })))
  await new Promise((done) => setTimeout(done, 0))
  expect(callback).not.toHaveBeenCalled()
  await vi.waitFor(() => expect(run.client.disconnect).toHaveBeenCalledOnce())
  const load = vi.fn<LoadPusher>(async () => run.make)
  await createPusherConnector({ key: 'fixturekey', cluster: 'ap1', loadClient: load })({ ...run.options, signal: abort.signal })
  expect(run.make).toHaveBeenCalledOnce()
})

test('unconfigured realtime acquires nothing; unsupported channel/invalid socket and repeated 401 fail closed', async () => {
  const run = fixture()
  const fetcher = vi.fn<typeof fetch>().mockImplementation(async () => new Response('{}', { status: 401 }))
  expect(await createPusherConnector({ loadClient: async () => run.make })(run.options)).toBeNull()
  expect(run.make).not.toHaveBeenCalled()
  const lease = await run.connector(fetcher)(run.options)
  try {
    for (const params of [{ socketId: 'bad', channelName: FEED_CHANNEL }, { socketId: '123.456', channelName: 'private-other' }]) {
      const callback = vi.fn(); run.authorize()(params, callback)
      await vi.waitFor(() => expect(callback).toHaveBeenCalledWith(expect.any(Error), null))
    }
    expect(fetcher).not.toHaveBeenCalled()
    const callback = vi.fn(); run.authorize()({ socketId: '123.456', channelName: FEED_CHANNEL }, callback)
    await vi.waitFor(() => expect(callback).toHaveBeenCalledWith(expect.any(Error), null))
    expect(fetcher).toHaveBeenCalledTimes(2)
    expect(run.options.onState).toHaveBeenCalledWith('error')
  } finally { lease?.dispose() }
})

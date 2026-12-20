import type { Server } from 'node:http'

export async function drainAndClose(server: Server | undefined, releaseProviders: () => Promise<void>): Promise<void> {
  if (server) {
    await new Promise<void>((resolveClose) => {
      server.close(() => resolveClose())
      server.closeIdleConnections()
    })
  }
  // HTTP handlers have finished publishing before their provider agents are destroyed.
  await releaseProviders()
}

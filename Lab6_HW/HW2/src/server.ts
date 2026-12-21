import { serveStdio } from '@modelcontextprotocol/server/stdio'
import { loadProjects } from './config.js'
import { createServer, diagnostic } from './presentation/mcp.js'

try {
  await loadProjects(process.env.HW2_PROJECT_ROOTS)
  // Only complete handlers are registered. Scanner wiring is added in WBS 3.2.
  const handle = serveStdio(() => createServer(), {
    legacy: 'reject', onerror: () => diagnostic('transport'), maxSubscriptions: 0,
  })
  for (const signal of ['SIGINT', 'SIGTERM'] as const) process.once(signal, () => {
    void handle.close().catch(() => { diagnostic('shutdown'); process.exitCode = 1 })
  })
  diagnostic('ready')
} catch {
  diagnostic('startup')
  process.exitCode = 1
}

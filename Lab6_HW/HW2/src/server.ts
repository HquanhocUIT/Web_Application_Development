import { serveStdio } from '@modelcontextprotocol/server/stdio'
import { loadProjects } from './config.js'
import { createServer, diagnostic } from './presentation/mcp.js'
import { createScanner } from './application/scan.js'
import { readScoped, scopedDirectory, walk } from './infrastructure/files.js'
import { gitSnapshot } from './infrastructure/git.js'
import { detect } from './infrastructure/detect.js'
import { loadRoutes } from './domain/audit.js'
import { RouteBrowser } from './infrastructure/browser.js'
import { AuditStore } from './application/audit.js'
import { createAuditor } from './infrastructure/wcag.js'

try {
  const projects = await loadProjects(process.env.HW2_PROJECT_ROOTS)
  const scanner = createScanner(projects, { directory: scopedDirectory, walk, read: readScoped, git: gitSnapshot, detect })
  const auditor = createAuditor(new RouteBrowser(loadRoutes(process.env.HW2_AUDIT_ROUTES)), new AuditStore())
  const handle = serveStdio(() => createServer(scanner, auditor), {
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

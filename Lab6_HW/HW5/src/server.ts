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
import { ApprovalGate } from './domain/approval.js'
import { ipcApproval } from './infrastructure/approval-ipc.js'
import { createProposer } from './application/propose.js'
import { unifiedDiff, unsafeSource } from './infrastructure/patch.js'
import { segments } from './infrastructure/files.js'
import { applyScoped } from './infrastructure/write.js'
import { refactorSource } from './infrastructure/refactor.js'

try {
  const projects = await loadProjects(process.env.HW5_PROJECT_ROOTS)
  const scanner = createScanner(projects, { directory: scopedDirectory, walk, read: readScoped, git: gitSnapshot, detect })
  const store = new AuditStore()
  const auditor = createAuditor(new RouteBrowser(loadRoutes(process.env.HW5_AUDIT_ROUTES)), store)
  const channel = process.send ? ipcApproval() : undefined
  const proposer = createProposer(projects, store, new ApprovalGate(channel?.ask), { segments, read: readScoped, unsafe: unsafeSource, diff: unifiedDiff, refactor: refactorSource, apply: applyScoped })
  const handle = serveStdio(() => createServer(scanner, auditor, proposer), {
    legacy: 'reject', onerror: () => diagnostic('transport'), maxSubscriptions: 0,
  })
  for (const signal of ['SIGINT', 'SIGTERM'] as const) process.once(signal, () => {
    channel?.close()
    void handle.close().catch(() => { diagnostic('shutdown'); process.exitCode = 1 })
  })
  process.stdin.once('end', () => { channel?.close(); if (process.connected) process.disconnect() })
  diagnostic('ready')
} catch {
  diagnostic('startup')
  process.exitCode = 1
}

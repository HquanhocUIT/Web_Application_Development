import { McpServer } from '@modelcontextprotocol/server'
import { loadRoutes } from '../domain/audit.js'
import { configureWcagTool, registerWcagTool } from '../../mcp-dev-agent/tools/auditWcag.js'
import type { AuditInput, AuditReport } from '../domain/audit.js'
import { proposalInputSchema, proposalReportSchema } from '../domain/proposal.js'
import type { ProposalInput, ProposalReport } from '../domain/proposal.js'

import { registerScanTool } from '../../mcp-dev-agent/tools/scanEnvSecrets.js'
import type { Scanner } from '../../mcp-dev-agent/tools/scanEnvSecrets.js'
export type { Scanner } from '../../mcp-dev-agent/tools/scanEnvSecrets.js'
export function diagnostic(event: 'ready' | 'startup' | 'transport' | 'shutdown'): void {
  process.stderr.write(`HW5 MCP: ${event}\n`)
}

export function createServer(scanner?: Scanner, auditor?: (input: AuditInput, signal?: AbortSignal) => Promise<AuditReport>, proposer?: (input: ProposalInput, signal?: AbortSignal) => Promise<ProposalReport>): McpServer {
  const server = new McpServer({ name: 'hw5-webdev-qa', version: '0.1.0' }, {
    logger: { debug: () => diagnostic('transport'), warn: () => diagnostic('transport') },
  })
  server.server.onerror = () => diagnostic('transport')
  if (scanner) registerScanTool(server, scanner)
  if (auditor) {
    configureWcagTool(server, { auditor, routes: loadRoutes(process.env.HW5_AUDIT_ROUTES) })
    registerWcagTool(server)
  }
  if (proposer) server.registerTool('propose_a11y_patch', {
    description: 'Explicit human approval required before diff generation or source modification. Default proposal-only; apply:true requests a separately reviewed exact source replacement. No self-approval or autonomous writes.',
    inputSchema: proposalInputSchema, outputSchema: proposalReportSchema,
    annotations: { readOnlyHint: false, destructiveHint: true, openWorldHint: false },
  }, async (input, context) => {
    try { const report = proposalReportSchema.parse(await proposer(input, context.mcpReq.signal)); return { structuredContent: report, content: [{ type: 'text', text: JSON.stringify(report) }] } }
    catch { return { isError: true, content: [{ type: 'text', text: 'Proposal rejected, unavailable or not approved.' }] } }
  })
  return server
}

import type { McpServer } from '@modelcontextprotocol/server'
import { scanInputSchema, scanReportSchema, ScanError } from '../../src/domain/report.js'
import type { ScanInput, ScanReport } from '../../src/domain/report.js'
export type Scanner = (input: ScanInput, signal?: AbortSignal) => Promise<ScanReport>
export function registerScanTool(server: McpServer, scanner: Scanner): void {
  server.registerTool('scan_env_secrets', {
    description: 'Autonomous read-only bounded AST/regex scan inside operator-authorized projects. Only masked findings and env/Git states are returned. Never executes source.',
    inputSchema: scanInputSchema, outputSchema: scanReportSchema,
    annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: false, idempotentHint: true },
  }, async (input, context) => {
    try {
      const result = scanReportSchema.parse(await scanner(input, context.mcpReq.signal))
      return { content: [{ type: 'text', text: JSON.stringify(result) }], structuredContent: result }
    } catch (error) {
      return { isError: true, content: [{ type: 'text', text: error instanceof ScanError ? error.message : 'Scan unavailable.' }] }
    }
  })
}

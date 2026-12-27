import type { McpServer } from '@modelcontextprotocol/server'
import { z } from 'zod'
import { auditInputSchema, auditReportSchema, authorizedUrl, loadRoutes } from '../../src/domain/audit.js'
import type { AuditInput, AuditReport } from '../../src/domain/audit.js'
import { AuditStore } from '../../src/application/audit.js'
import { RouteBrowser } from '../../src/infrastructure/browser.js'
import { createAuditor } from '../../src/infrastructure/wcag.js'

// The pure parser is shared with the actual Chromium ariaSnapshot inspection path.
export { parseA11ySnapshot } from '../../src/domain/audit.js'
export const wcagToolInput = z.strictObject({
  url: z.url().max(2048).optional(),
  routeId: auditInputSchema.shape.routeId.optional(),
  viewport: auditInputSchema.shape.viewport,
}).refine((input) => Boolean(input.url) !== Boolean(input.routeId), 'Supply exactly one URL or legacy routeId.')
export const wcagToolOutput = auditReportSchema.extend({
  violationCount: z.number().int().nonnegative(), violations: auditReportSchema.shape.findings,
  reviews: auditReportSchema.shape.findings,
})
type Dependencies = { auditor(input: AuditInput, signal?: AbortSignal): Promise<AuditReport>; routes: ReadonlyMap<string, string> }
const configured = new WeakMap<McpServer, Dependencies>()
export function configureWcagTool(server: McpServer, dependencies: Dependencies): void { configured.set(server, dependencies) }

export function registerWcagTool(server: McpServer): void {
  const routes = configured.get(server)?.routes ?? loadRoutes(process.env.HW5_AUDIT_ROUTES)
  const auditor = configured.get(server)?.auditor ?? createAuditor(new RouteBrowser(routes), new AuditStore())
  server.registerTool('audit_wcag_route', {
    description: 'Read-only headless Chromium accessibility snapshot and AA audit of an exact authorized local URL. Heading skips are review candidates; automation does not certify conformance.',
    inputSchema: wcagToolInput, outputSchema: wcagToolOutput,
    annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: false },
  }, async (input, context) => {
    try {
      const routeId = input.url ? [...routes].find(([, value]) => value === authorizedUrl(input.url!))?.[0] : input.routeId
      if (!routeId) throw new Error()
      const report = auditReportSchema.parse(await auditor({ routeId, viewport: input.viewport }, context.mcpReq.signal))
      const violations = report.findings.filter((finding) => finding.status === 'violation')
      const reviews = report.findings.filter((finding) => finding.status !== 'violation')
      const result = wcagToolOutput.parse({ ...report, violationCount: violations.length, violations, reviews })
      return { content: [{ type: 'text', text: JSON.stringify(result) }], structuredContent: result }
    } catch { return { isError: true, content: [{ type: 'text', text: 'Audit unavailable or URL unauthorized.' }] } }
  })
}

import { z } from 'zod'

export const auditInputSchema = z.strictObject({
  routeId: z.string().regex(/^[a-zA-Z0-9_-]{1,40}$/),
  viewport: z.enum(['mobile', 'tablet', 'desktop']).default('desktop'),
})
export type AuditInput = z.infer<typeof auditInputSchema>
export const treeNodeSchema = z.strictObject({ role: z.string().regex(/^[a-z]+$/), named: z.boolean(), level: z.number().int().positive().optional() })
export type TreeNode = z.infer<typeof treeNodeSchema>
export const auditFindingSchema = z.strictObject({
  id: z.string(), ruleId: z.string(), criterion: z.array(z.string()),
  status: z.enum(['violation', 'review', 'incomplete']),
  engine: z.enum(['aria-tree', 'axe', 'dom']),
  location: z.string(), summary: z.string(),
})
export const auditReportSchema = z.strictObject({
  auditId: z.string().uuid(), routeId: z.string(), viewport: auditInputSchema.shape.viewport,
  findings: z.array(auditFindingSchema).max(500),
  tree: z.array(treeNodeSchema).max(2000),
  diagnostics: z.strictObject({ blockedRequests: z.number().int().nonnegative(), consoleIssues: z.number().int().nonnegative(), horizontalOverflow: z.boolean(), truncated: z.boolean() }),
  limitations: z.array(z.string()),
  // HW5 public adapter requires these fields; core reports remain compatible with HW2.
  violationCount: z.number().int().nonnegative().optional(),
  violations: z.array(auditFindingSchema).max(500).optional(),
  reviews: z.array(auditFindingSchema).max(500).optional(),
})
export type AuditReport = z.infer<typeof auditReportSchema>

export function authorizedUrl(value: string): string {
  const url = new URL(value)
  if (!['http:', 'https:'].includes(url.protocol) || !['127.0.0.1', '[::1]'].includes(url.hostname) || url.username || url.password || url.search || url.hash) throw new Error('Route not authorized.')
  return url.href
}

export function loadRoutes(raw: string | undefined): ReadonlyMap<string, string> {
  try {
    const values = z.record(z.string().regex(/^[a-zA-Z0-9_-]{1,40}$/), z.string().max(2048)).parse(JSON.parse(raw ?? '{}'))
    if (Object.keys(values).length > 30) throw new Error()
    return new Map(Object.entries(values).map(([id, value]) => [id, authorizedUrl(value)]))
  } catch { throw new Error('Invalid HW5_AUDIT_ROUTES.') }
}

// Retain structural evidence only: labels, input values and page text never leave this boundary.
export function parseA11ySnapshot(snapshot: string): TreeNode[] {
  return snapshot.split('\n').flatMap((line) => {
    const match = /^\s*-\s+([a-z]+)(?:\s+"([^"\n]*)")?/.exec(line)
    if (!match || !match[1]) return []
    const level = /\[level=(\d+)\]/.exec(line)?.[1]
    return [{ role: match[1], named: Boolean(match[2]?.trim()), ...(level ? { level: Number(level) } : {}) }]
  }).slice(0, 2000)
}
export const summarizeTree = parseA11ySnapshot

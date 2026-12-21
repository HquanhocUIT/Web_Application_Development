import { z } from 'zod'

export const limits = Object.freeze({ entries: 2000, fileBytes: 262144, totalBytes: 4194304, findings: 500, skips: 200, milliseconds: 10000 })
export const scanInputSchema = z.strictObject({
  projectId: z.string().regex(/^[a-zA-Z0-9_-]{1,40}$/),
  directory: z.string().min(1).max(240).default('.'),
  includeIgnoredEnv: z.boolean().default(false),
})
export type ScanInput = z.infer<typeof scanInputSchema>
export const findingSchema = z.strictObject({
  ruleId: z.enum(['credential-literal', 'credential-format', 'bearer-token', 'public-env-reference']),
  engine: z.enum(['ast', 'regex']),
  severity: z.enum(['high', 'medium']),
  confidence: z.enum(['high', 'medium']),
  path: z.string(),
  line: z.number().int().positive(),
  column: z.number().int().positive(),
  maskedValue: z.literal('[REDACTED]'),
})
export type Finding = z.infer<typeof findingSchema>
export const gitStateSchema = z.enum(['staged', 'unstaged', 'untracked', 'ignored', 'clean', 'unknown'])
export type GitState = z.infer<typeof gitStateSchema>
export const skipReasonSchema = z.enum(['excluded', 'link', 'unsupported', 'oversized', 'binary', 'unreadable', 'ignored-env', 'entry-limit', 'byte-limit', 'depth-limit', 'syntax-error'])
export type SkipReason = z.infer<typeof skipReasonSchema>
export const scanReportSchema = z.strictObject({
  projectId: z.string(),
  findings: z.array(findingSchema).max(limits.findings),
  envFiles: z.array(z.strictObject({ path: z.string(), example: z.boolean(), states: z.array(gitStateSchema).min(1) })).max(limits.entries),
  coverage: z.strictObject({
    visited: z.number().int().nonnegative(),
    scanned: z.number().int().nonnegative(),
    bytes: z.number().int().nonnegative(),
    skipped: z.number().int().nonnegative(),
    truncated: z.boolean(),
    git: z.enum(['available', 'unavailable']),
    skips: z.array(z.strictObject({ path: z.string(), reason: skipReasonSchema })).max(limits.skips),
  }),
  limitations: z.array(z.string()),
})
export type ScanReport = z.infer<typeof scanReportSchema>

export class ScanError extends Error {
  constructor(readonly code: 'scope' | 'cancelled' | 'timeout' | 'unavailable') {
    super({ scope: 'Project or directory is not authorized.', cancelled: 'Scan cancelled.', timeout: 'Scan time limit reached.', unavailable: 'Scan unavailable.' }[code])
  }
}

export function checkBudget(signal: AbortSignal | undefined, started: number): void {
  if (signal?.aborted) throw new ScanError('cancelled')
  if (Date.now() - started > limits.milliseconds) throw new ScanError('timeout')
}

export function safePath(path: string): string {
  return path.split('/').map((part) => hasControl(part) || /(?:sk-|gh[pousr]_|github_pat_|AKIA|AIza)|[A-Za-z0-9_=-]{32}|(?:token|password|secret|api[_-]?key)[=:_-].{8}/i.test(part) ? '[REDACTED]' : part).join('/')
}

export function hasControl(value: string): boolean { return [...value].some((char) => char.charCodeAt(0) < 32 || char.charCodeAt(0) === 127) }

export function isEnv(path: string): boolean { return /(?:^|\/)\.env(?:\.[^/]*)?$/i.test(path) }
export function isExample(path: string): boolean { return /(?:^|\/)\.env\.(?:example|sample|template)(?:\.|$)/i.test(path) }

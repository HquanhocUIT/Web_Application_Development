import { randomUUID } from 'node:crypto'
import { z } from 'zod'

export const previewSchema = z.strictObject({
  projectId: z.string(), path: z.string(), auditId: z.string().uuid(), findingId: z.string(),
  sourceVersion: z.string().regex(/^[a-f0-9]{64}$/), before: z.string().max(4000), after: z.string().max(4000),
  apply: z.boolean().optional(),
})
export type Preview = z.infer<typeof previewSchema>
export const approvalRequestSchema = z.strictObject({ type: z.literal('hw5-approval-request'), requestId: z.string().uuid(), preview: previewSchema })
export const approvalResponseSchema = z.strictObject({ type: z.literal('hw5-approval-response'), requestId: z.string().uuid(), approved: z.boolean() })
export type ApprovalRequest = z.infer<typeof approvalRequestSchema>
export type ApprovalChannel = (request: ApprovalRequest, signal?: AbortSignal) => Promise<boolean>
export type Permit = { run<T>(effect: () => Promise<T>): Promise<T> }

export class ApprovalGate {
  private pending = false
  private readonly denied = new Set<string>()
  constructor(private readonly ask: ApprovalChannel = async () => false, private readonly ttl = 60000, private readonly now = Date.now) {}

  async authorize(preview: Preview, currentVersion: () => Promise<string>, signal?: AbortSignal): Promise<Permit> {
    const frozen = previewSchema.parse(structuredClone(preview))
    const binding = JSON.stringify(frozen)
    if (this.pending || this.denied.has(binding) || signal?.aborted) throw new Error('Human approval required or denied.')
    this.pending = true
    const at = this.now()
    let approved: boolean
    try { approved = await this.ask({ type: 'hw5-approval-request', requestId: randomUUID(), preview: structuredClone(frozen) }, signal) === true }
    catch { approved = false }
    finally { this.pending = false }
    if (!approved || signal?.aborted || this.now() - at > this.ttl) {
      if (this.denied.size >= 100) this.denied.clear()
      this.denied.add(binding)
      throw new Error('Human approval required or denied.')
    }
    let used = false
    return { run: async (effect) => {
      if (used) throw new Error('Approval cannot be reused.')
      used = true
      if (signal?.aborted || this.now() - at > this.ttl || await currentVersion() !== frozen.sourceVersion) throw new Error('Approval expired or source changed.')
      return effect()
    } }
  }
}

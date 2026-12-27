import { z } from 'zod'

export const proposalInputSchema = z.strictObject({
  projectId: z.string().regex(/^[a-zA-Z0-9_-]{1,40}$/), path: z.string().min(1).max(240),
  auditId: z.string().uuid(), findingId: z.string().regex(/^finding-\d+$/),
  before: z.string().min(1).max(4000), after: z.string().max(4000),
  apply: z.boolean().optional(),
})
export type ProposalInput = z.infer<typeof proposalInputSchema>
export const proposalReportSchema = z.strictObject({
  proposalId: z.string().uuid(), projectId: z.string(), path: z.string(), auditId: z.string().uuid(), findingId: z.string(),
  sourceVersion: z.string().regex(/^[a-f0-9]{64}$/), diff: z.string().max(50000),
  approved: z.literal(true), applied: z.boolean(),
})
export type ProposalReport = z.infer<typeof proposalReportSchema>

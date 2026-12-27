import { createHash, randomUUID } from 'node:crypto'
import { resolve } from 'node:path'
import { proposalInputSchema, proposalReportSchema } from '../domain/proposal.js'
import type { ProposalInput, ProposalReport } from '../domain/proposal.js'
import type { ApprovalGate } from '../domain/approval.js'
import type { AuditStore } from './audit.js'
import { safePath } from '../domain/report.js'

export interface ProposalPorts {
  segments(path: string): string[]
  read(root: string, path: string): Promise<Buffer>
  unsafe(path: string, text: string): boolean
  diff(path: string, before: string, after: string): string
  refactor?(path: string, original: string, before: string, after: string): string
  apply?(root: string, path: string, expected: string, updated: string, signal?: AbortSignal): Promise<void>
}
const version = (source: string) => createHash('sha256').update(source).digest('hex')

export function createProposer(projects: ReadonlyMap<string, string>, store: AuditStore, gate: ApprovalGate, ports: ProposalPorts) {
  return async (raw: ProposalInput, signal?: AbortSignal): Promise<ProposalReport> => {
    try {
      const input = proposalInputSchema.parse(raw)
      const root = projects.get(input.projectId)
      if (!root || !/\.(?:html|[jt]sx|css)$/i.test(input.path) || safePath(input.path) !== input.path || !store.finding(input.auditId, input.findingId) || input.before === input.after || signal?.aborted) throw new Error()
      const parts = ports.segments(input.path)
      const absolute = resolve(root, ...parts)
      const read = async () => new TextDecoder('utf-8', { fatal: true, ignoreBOM: true }).decode(await ports.read(root, absolute))
      const original = await read()
      const index = original.indexOf(input.before)
      if (index < 0 || index !== original.lastIndexOf(input.before)) throw new Error()
      if (/\.[jt]sx$/i.test(input.path) && !ports.refactor) throw new Error()
      const updated = ports.refactor ? ports.refactor(input.path, original, input.before, input.after) : original.slice(0, index) + input.after + original.slice(index + input.before.length)
      if (ports.unsafe(input.path, original) || ports.unsafe(input.path, updated)) throw new Error()
      const sourceVersion = version(original)
      if (input.apply === true && !ports.apply) throw new Error()
      const permit = await gate.authorize({ ...input, sourceVersion }, async () => version(await read()), signal)
      return await permit.run(async () => {
        if (!store.finding(input.auditId, input.findingId)) throw new Error()
        const diff = ports.diff(input.path, original, updated)
        const report = proposalReportSchema.parse({ proposalId: randomUUID(), projectId: input.projectId, path: input.path, auditId: input.auditId, findingId: input.findingId,
          sourceVersion, diff, approved: true, applied: input.apply === true })
        if (input.apply === true) await ports.apply!(root, input.path, original, updated, signal)
        return report
      })
    } catch { throw new Error('Proposal rejected, unavailable or not approved.') }
  }
}

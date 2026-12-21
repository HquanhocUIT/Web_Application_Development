import { approvalResponseSchema } from '../domain/approval.js'
import type { ApprovalChannel } from '../domain/approval.js'

// The local parent process is the trusted operator host. No decision travels in MCP arguments/stdin.
export function ipcApproval(timeoutMs = 30000): { ask: ApprovalChannel; close(): void } {
  const pending = new Map<string, (approved: boolean) => void>()
  const receive = (message: unknown) => {
    const parsed = approvalResponseSchema.safeParse(message)
    if (!parsed.success) return
    const finish = pending.get(parsed.data.requestId)
    if (finish) finish(parsed.data.approved)
  }
  const close = () => { for (const finish of [...pending.values()]) finish(false); process.off('message', receive); process.off('disconnect', close) }
  process.on('message', receive)
  process.once('disconnect', close)
  const ask: ApprovalChannel = async (request, signal) => {
    if (!process.send || !process.connected || signal?.aborted || pending.size) return false
    return new Promise<boolean>((resolve) => {
      const finish = (approved: boolean) => {
        clearTimeout(timer)
        pending.delete(request.requestId)
        signal?.removeEventListener('abort', abort)
        resolve(approved)
      }
      const abort = () => finish(false)
      const timer = setTimeout(() => finish(false), timeoutMs)
      pending.set(request.requestId, finish)
      signal?.addEventListener('abort', abort, { once: true })
      process.send?.(request, undefined, undefined, (error: Error | null) => { if (error) finish(false) })
    })
  }
  return { ask, close }
}

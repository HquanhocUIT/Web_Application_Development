import { MockLanguageModelV4 } from 'ai/test'
import type { AuditReport } from '../domain/audit.js'

// An explicitly synthetic demo, not a live language-model result.
export function demoModel(audit: () => AuditReport | undefined) {
  let step = 0
  return new MockLanguageModelV4({ provider: 'hw2-synthetic-demo', modelId: 'scripted-fixture-sequence', doGenerate: async () => {
    step++
    const report = audit(), finding = report?.findings.find((item) => item.status === 'violation')
    const call = step === 1 ? { name: 'scan_env_secrets', input: { projectId: 'demo' } } : step === 2 ? { name: 'audit_wcag_route', input: { routeId: 'bad' } } : step === 3 && finding && report ? {
      name: 'propose_a11y_patch', input: { projectId: 'demo', path: 'page.html', auditId: report.auditId, findingId: finding.id, before: '<button></button>', after: '<button type="button">Send</button>' },
    } : undefined
    return { content: call ? [{ type: 'tool-call', toolCallId: `demo-${step}`, toolName: call.name, input: JSON.stringify(call.input) }] : [{ type: 'text', text: 'Synthetic demo sequence finished. Inspect actual tool observations; no source changes were made.' }],
      finishReason: { unified: call ? 'tool-calls' : 'stop', raw: undefined }, warnings: [],
      usage: { inputTokens: { total: 1, noCache: 1, cacheRead: 0, cacheWrite: 0 }, outputTokens: { total: 1, text: 1, reasoning: 0 } } }
  } })
}

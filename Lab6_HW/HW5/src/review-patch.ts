import { readFile, stat } from 'node:fs/promises'
import { z } from 'zod'
import { openReviewedHost } from './presentation/host.js'
import { confirm } from './presentation/operator.js'
import { auditReportSchema } from './domain/audit.js'
import { proposalReportSchema } from './domain/proposal.js'
import { unsafeSource } from './infrastructure/patch.js'

const requestSchema = z.strictObject({ projectId: z.string(), path: z.string(), routeId: z.string(),
  before: z.string().min(1).max(4000), after: z.string().max(4000), apply: z.boolean().optional(),
})
async function main() {
  if (process.argv[2] !== '--request' || !process.argv[3] || process.argv.length !== 4) throw new Error()
  const file = process.argv[3]
  if (!(await stat(file)).isFile() || (await stat(file)).size > 16000) throw new Error()
  const input = requestSchema.parse(JSON.parse(await readFile(file, 'utf8')))
  const { routeId, ...source } = input
  if (unsafeSource(input.path, input.before + input.after)) throw new Error()
  const host = await openReviewedHost({ roots: process.env.HW5_PROJECT_ROOTS ?? '', routes: process.env.HW5_AUDIT_ROUTES ?? '{}' }, (request) => confirm({ stage: 'server execution boundary', ...request }))
  try {
    const result = await host.call('audit_wcag_route', { routeId })
    if (result.isError) throw new Error()
    const report = auditReportSchema.parse(result.structuredContent)
    const finding = report.findings.find((entry) => entry.status === 'violation')
    if (!finding) throw new Error()
    const proposal = { ...source, auditId: report.auditId, findingId: finding.id }
    if (!await confirm({ stage: 'before mutating tool invocation', finding, input: proposal })) {
      process.stdout.write(JSON.stringify({ invoked: false, approved: false }) + '\n'); return
    }
    const response = await host.call('propose_a11y_patch', proposal)
    if (response.isError) throw new Error()
    process.stdout.write(JSON.stringify(proposalReportSchema.parse(response.structuredContent)) + '\n')
  } finally { await host.close() }
}
await main().catch(() => { process.stderr.write('Patch workflow rejected or unavailable. Inspect source/status before retrying; no success is claimed.\n'); process.exitCode = 1 })

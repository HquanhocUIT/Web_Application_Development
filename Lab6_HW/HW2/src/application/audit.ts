import type { AuditReport } from '../domain/audit.js'

export class AuditStore {
  private readonly reports = new Map<string, { report: AuditReport; at: number }>()
  put(report: AuditReport): void {
    while (this.reports.size >= 20) { const oldest = this.reports.keys().next().value; if (oldest) this.reports.delete(oldest) }
    this.reports.set(report.auditId, { report: structuredClone(report), at: Date.now() })
  }
  finding(auditId: string, findingId: string): AuditReport['findings'][number] | undefined {
    const entry = this.reports.get(auditId)
    return entry && Date.now() - entry.at < 300000 ? entry.report.findings.find((finding) => finding.id === findingId && finding.status === 'violation') : undefined
  }
}

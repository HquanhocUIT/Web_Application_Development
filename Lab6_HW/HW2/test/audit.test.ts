import assert from 'node:assert/strict'
import { test } from 'node:test'
import { auditInputSchema, auditReportSchema } from '../src/domain/audit.js'
import { RouteBrowser } from '../src/infrastructure/browser.js'
import { AuditStore } from '../src/application/audit.js'
import { createAuditor } from '../src/infrastructure/wcag.js'
import { pages } from './pages.js'

test('structured WCAG audit separates verified violations, heading review and incomplete checks', { timeout: 45000 }, async (t) => {
  const { origin } = await pages(t)
  const browser = new RouteBrowser(new Map([['good', `${origin}/good`], ['bad', `${origin}/bad`]]))
  const store = new AuditStore()
  const audit = createAuditor(browser, store)
  const bad = await audit(auditInputSchema.parse({ routeId: 'bad' }))
  assert.ok(auditReportSchema.safeParse(bad).success)
  for (const rule of ['accessible-name', 'heading-order', 'button-name', 'label', 'image-alt', 'html-has-lang']) assert.ok(bad.findings.some((finding) => finding.ruleId === rule), rule)
  const violation = bad.findings.find((finding) => finding.status === 'violation')
  assert.ok(violation && store.finding(bad.auditId, violation.id))
  assert.deepEqual(bad.findings.find((finding) => finding.ruleId === 'accessible-name')?.criterion, ['4.1.2'])
  assert.ok(!JSON.stringify(bad).includes('Skipped heading'))
  for (const viewport of ['mobile', 'tablet', 'desktop'] as const) {
    const good = await audit(auditInputSchema.parse({ routeId: 'good', viewport }))
    assert.deepEqual(good.findings.filter((finding) => finding.status === 'violation'), [])
    assert.equal(good.diagnostics.consoleIssues, 0)
    assert.equal(good.diagnostics.horizontalOverflow, false)
  }
  assert.equal(browser.activeBrowsers, 0)
  assert.equal(browser.activeContexts, 0)
})

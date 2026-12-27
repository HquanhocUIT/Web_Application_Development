import { randomUUID } from 'node:crypto'
import { auditReportSchema } from '../domain/audit.js'
import type { AuditInput, AuditReport } from '../domain/audit.js'
import type { RouteBrowser } from './browser.js'
import type { AuditStore } from '../application/audit.js'

export function createAuditor(browser: RouteBrowser, store: AuditStore) {
  return async (input: AuditInput, signal?: AbortSignal): Promise<AuditReport> => browser.inspect(input, async (page, observation) => {
    const findings: AuditReport['findings'] = []
    const add = (ruleId: string, criterion: string[], status: 'violation' | 'review' | 'incomplete', engine: 'aria-tree' | 'axe' | 'dom', location: string, summary: string) => {
      findings.push({ id: `finding-${findings.length + 1}`, ruleId, criterion, status, engine, location, summary })
    }
    let headingLevel = 0
    observation.tree.forEach((node, index) => {
      if (['button', 'textbox', 'combobox', 'checkbox', 'radio', 'slider'].includes(node.role) && !node.named) add('accessible-name', ['4.1.2'], 'violation', 'aria-tree', `tree:${index + 1}`, 'Interactive control has no accessible name. Separately review visible labels/instructions under 3.3.2.')
      if (node.role === 'heading' && node.level) {
        if (node.level > headingLevel + 1) add('heading-order', ['1.3.1'], 'review', 'aria-tree', `tree:${index + 1}`, 'Heading levels skip a rank; review the intended document hierarchy.')
        headingLevel = node.level
      }
    })
    const { default: AxeBuilder } = await import('@axe-core/playwright')
    const axe = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze()
    for (const [results, status] of [[axe.violations, 'violation'], [axe.incomplete, 'incomplete']] as const) {
      for (const result of results) {
        const criteria = result.tags.flatMap((tag) => { const match = /^wcag(\d)(\d)(\d+)$/.exec(tag); return match ? [`${match[1]}.${match[2]}.${match[3]}`] : [] })
        // Do not return raw HTML, page-derived selectors, input values or failure summaries.
        for (let index = 0; index < result.nodes.length && findings.length < 500; index++) add(result.id, criteria, status, 'axe', `axe:${result.id}:${index + 1}`, result.help)
      }
    }
    if (observation.horizontalOverflow) add('reflow-review', ['1.4.10'], 'review', 'dom', 'document', 'Horizontal overflow needs review for WCAG reflow exceptions.')
    const smallTargets = await page.locator('button, input:not([type=hidden]), select, a[href]').evaluateAll((elements) => elements.filter((element) => { const box = element.getBoundingClientRect(); return box.width > 0 && box.height > 0 && (box.width < 24 || box.height < 24) }).length)
    if (smallTargets) add('target-size-review', ['2.5.8'], 'review', 'dom', 'interactive-controls', 'Small targets require review of spacing and WCAG target-size exceptions.')
    await page.keyboard.press('Tab')
    const focus = await page.evaluate(() => document.activeElement !== document.body && document.activeElement !== document.documentElement)
    if (!focus && observation.tree.some((node) => ['button', 'textbox', 'link'].includes(node.role))) add('keyboard-review', ['2.1.1', '2.4.7'], 'review', 'dom', 'document', 'Initial Tab did not focus an interactive element; manually review keyboard access and visible focus.')
    const report = auditReportSchema.parse({ auditId: randomUUID(), routeId: input.routeId, viewport: input.viewport, findings: findings.slice(0, 500), tree: observation.tree,
      diagnostics: { blockedRequests: observation.blockedRequests, consoleIssues: observation.consoleIssues, horizontalOverflow: observation.horizontalOverflow, truncated: findings.length > 500 || observation.tree.length >= 2000 },
      limitations: ['Static CSP-isolated document audit; external resources, scripts, frames and redirects are blocked. Dynamic application states are not assessed.', 'Accessibility tree evidence is structural only; page labels, values, HTML and raw selectors are withheld.', 'Automated checks do not certify WCAG 2.2 AA. Review contrast incompletes, heading semantics, screen-reader behavior, keyboard/focus, target exceptions and reflow manually.'] })
    store.put(report)
    return report
  }, signal)
}

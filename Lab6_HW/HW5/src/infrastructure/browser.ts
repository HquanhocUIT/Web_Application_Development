import type { Browser, Page } from 'playwright'
import { authorizedUrl, parseA11ySnapshot } from '../domain/audit.js'
import type { AuditInput, TreeNode } from '../domain/audit.js'

export type Observation = { tree: TreeNode[]; blockedRequests: number; consoleIssues: number; horizontalOverflow: boolean }
export type PageInspector<T> = (page: Page, observation: Observation) => Promise<T>
export class RouteBrowser {
  activeContexts = 0
  activeBrowsers = 0
  private busy = false
  constructor(private readonly routes: ReadonlyMap<string, string>, private readonly launch: () => Promise<Browser> = async () => (await import('playwright')).chromium.launch({ headless: true })) {}

  async inspect<T>(input: AuditInput, inspect: PageInspector<T>, signal?: AbortSignal): Promise<T> {
    const configured = this.routes.get(input.routeId)
    if (!configured || this.busy || signal?.aborted) throw new Error('Audit unavailable or route unauthorized.')
    const url = authorizedUrl(configured)
    this.busy = true
    let browser: Browser | undefined
    let context: Awaited<ReturnType<Browser['newContext']>> | undefined
    const close = async () => { if (browser) await browser.close().catch(() => {}) }
    let expired = false
    const abort = () => { expired = true; void close() }
    const timer = setTimeout(abort, 20000)
    signal?.addEventListener('abort', abort, { once: true })
    try {
      browser = await this.launch()
      this.activeBrowsers++
      if (signal?.aborted || expired) throw new Error()
      const width = { mobile: 320, tablet: 768, desktop: 1440 }[input.viewport]
      context = await browser.newContext({ viewport: { width, height: 1000 }, serviceWorkers: 'block', acceptDownloads: false, reducedMotion: 'reduce' })
      this.activeContexts++
      let blockedRequests = 0, consoleIssues = 0
      let navigationUsed = false
      await context.route('**/*', async (route) => {
        const request = route.request()
        if (!navigationUsed && request.method() === 'GET' && request.isNavigationRequest() && request.redirectedFrom() === null && request.url() === url && request.frame().parentFrame() === null) {
          navigationUsed = true
          const response = await route.fetch({ maxRedirects: 0, timeout: 8000 })
          const policy = "script-src 'none'; object-src 'none'; frame-src 'none'; connect-src 'none'; form-action 'none'; base-uri 'none'"
          const existing = response.headers()['content-security-policy']
          await route.fulfill({ response, headers: { ...response.headers(), 'content-security-policy': existing ? `${existing}, ${policy}` : policy } })
        }
        else { blockedRequests++; await route.abort() }
      })
      const page = await context.newPage()
      page.setDefaultTimeout(5000)
      page.on('console', (message) => { if (['warning', 'error'].includes(message.type())) consoleIssues++ })
      page.on('pageerror', () => { consoleIssues++ })
      page.on('dialog', (dialog) => { void dialog.dismiss() })
      page.on('popup', (popup) => { void popup.close() })
      await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 8000 })
      if (page.url() !== url) throw new Error()
      const snapshot = await page.locator('body').ariaSnapshot({ timeout: 5000 })
      if (!snapshot.trim() || snapshot.length > 500000) throw new Error()
      const horizontalOverflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth)
      const result = await inspect(page, { tree: parseA11ySnapshot(snapshot), blockedRequests, consoleIssues, horizontalOverflow })
      if (signal?.aborted || expired) throw new Error()
      return result
    } catch { throw new Error('Audit unavailable or route unauthorized.') }
    finally {
      clearTimeout(timer)
      signal?.removeEventListener('abort', abort)
      if (context) { await context.close().catch(() => {}); this.activeContexts-- }
      if (browser) { await close(); this.activeBrowsers-- }
      this.busy = false
    }
  }
}

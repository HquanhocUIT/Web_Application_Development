import { expect, test } from '@playwright/test'
import { writeFile } from 'node:fs/promises'
import { envelopeItems, envelopeList, vitalSamples } from '../support/envelopes'

test('verification receiver restricts origins and paths and serves generated security headers', async ({ request }) => {
  const page = await request.get('/')
  expect(page.headers()['x-content-type-options']).toBe('nosniff')
  expect(page.headers()['content-security-policy']).toContain("default-src 'self'")
  expect(page.headers()['content-security-policy']).not.toMatch(/unsafe-inline|unsafe-eval/)
  expect((await request.get('/', { headers: { Origin: 'https://untrusted.invalid' } })).status()).toBe(403)
  expect((await request.get('/', { headers: { Host: 'attacker.invalid' } })).status()).toBe(403)
  expect((await request.post('/monitoring/envelope', { headers: { Origin: 'https://untrusted.invalid' }, data: '{}' })).status()).toBe(403)
  expect((await request.get('/assets/%2f..%2f.env')).status()).toBe(404)
})

test('real enabled SDK sends native LCP, INP and CLS after interaction and page lifecycle', async ({ page, request }, info) => {
  await request.get('/__verification/clear')
  const diagnostics: string[] = []
  const cspIssues: unknown[] = []
  const cdp = await page.context().newCDPSession(page)
  await cdp.send('Audits.enable')
  cdp.on('Audits.issueAdded', (event) => { if (event.issue.code === 'ContentSecurityPolicyIssue') cspIssues.push(event) })
  page.on('console', (message) => { if (['warning', 'error'].includes(message.type())) diagnostics.push(message.text()) })
  page.on('pageerror', (error) => diagnostics.push(error.message))
  await page.addInitScript(() => {
    new PerformanceObserver((list) => {
      const entry = list.getEntries().at(-1)
      if (entry) document.documentElement.dataset.verificationLcp = String(entry.startTime)
    }).observe({ type: 'largest-contentful-paint', buffered: true })
  })
  await page.goto('/?token=synthetic-private-value')
  await expect(page.getByTestId('streak-count')).toHaveText('3')
  // A visible DOM node can precede the browser's first paint. Do not end LCP early.
  await page.waitForFunction(() => Number(document.documentElement.dataset.verificationLcp) > 0)
  const support = await page.evaluate(() => PerformanceObserver.supportedEntryTypes)
  await page.getByRole('button', { name: /Still here\. Still singing\./ }).click()
  await page.getByRole('dialog').getByRole('button', { name: 'Next story' }).click()
  await page.keyboard.press('Escape')
  await page.getByRole('button', { name: 'All', exact: true }).click()
  await page.waitForTimeout(300)
  await page.goto('about:blank')
  let envelopes: string[] = []
  try { await expect.poll(async () => {
    envelopes = envelopeList.parse(await (await request.get('/__verification/envelopes')).json())
    return new Set(vitalSamples(envelopeItems(envelopes)).map((m) => m.name)).size
  }, { timeout: 12_000 }).toBe(3) } finally {
    await writeFile(info.outputPath('observed-envelopes.json'), JSON.stringify(envelopes, null, 2))
    await writeFile(info.outputPath('observed-vitals.json'), JSON.stringify(vitalSamples(envelopeItems(envelopes)), null, 2))
  }
  const samples = vitalSamples(envelopeItems(envelopes))
  expect(samples.find((m) => m.name === 'lcp')?.value).toBeGreaterThan(0)
  expect(envelopes.join('')).not.toContain('synthetic-private-value')
  expect(diagnostics).toEqual([])
  expect(cspIssues).toEqual([])
  await writeFile(info.outputPath('native-web-vitals.json'), JSON.stringify({ scope: 'Actual Sentry SDK, synthetic DSN, local HTTP envelopes; not hosted ingestion', support, samples, diagnostics }, null, 2))
  await writeFile(info.outputPath('envelopes.json'), JSON.stringify(envelopes, null, 2))
})

test('native global error handler captures a controlled runtime ErrorEvent and redacts its message', async ({ page, request }, info) => {
  await request.get('/__verification/clear')
  await page.goto('/')
  await expect(page.getByTestId('streak-count')).toHaveText('3')
  const observed: string[] = []
  page.on('pageerror', (error) => observed.push(error.message))
  await page.evaluate(() => { window.dispatchEvent(new ErrorEvent('error', { message: 'HW6 controlled runtime error token=synthetic-sensitive', error: new Error('HW6 controlled runtime error token=synthetic-sensitive') })) })
  let envelopes: string[] = []
  await expect.poll(async () => {
    envelopes = envelopeList.parse(await (await request.get('/__verification/envelopes')).json())
    return envelopeItems(envelopes).some((item) => item && typeof item === 'object' && 'exception' in item)
  }, { timeout: 12_000 }).toBe(true)
  expect(envelopes.join('')).not.toContain('synthetic-sensitive')
  await writeFile(info.outputPath('runtime-error.json'), JSON.stringify({ scope: 'Deliberately dispatched synthetic runtime ErrorEvent; native SDK global handler; local receiver only', observedPageErrors: observed, items: envelopeItems(envelopes) }, null, 2))
})

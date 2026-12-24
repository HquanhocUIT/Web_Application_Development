import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { test } from 'node:test'
import { chromium } from 'playwright'
import { serveQaFixture } from './fixture-server.js'

test('approved QA fixture preserves original demo and supports named control, focus, reflow and crawler metadata', { timeout: 30000 }, async () => {
  assert.deepEqual(await readFile('demo/project/page.html'), await readFile('verification/lighthouse-2026-12-24/before/source.html'))
  const server = await serveQaFixture()
  const browser = await chromium.launch({ headless: true })
  try {
    const response = await fetch(server.url)
    assert.equal(response.status, 200)
    assert.match(response.headers.get('content-security-policy') ?? '', /default-src 'none'/)
    assert.match(response.headers.get('content-security-policy') ?? '', /connect-src 'self'/)
    const robots = await fetch(new URL('/robots.txt', server.url))
    assert.equal(robots.status, 200)
    assert.equal(await robots.text(), 'User-agent: *\nAllow: /\n')
    assert.equal((await fetch(server.url, { method: 'POST' })).status, 404)
    assert.equal((await fetch(new URL('/outside', server.url))).status, 404)
    for (const width of [320, 768, 1440]) {
      const context = await browser.newContext({ viewport: { width, height: 1000 } })
      try {
        const page = await context.newPage()
        const diagnostics: string[] = []
        page.on('console', (message) => { if (['error', 'warning'].includes(message.type())) diagnostics.push(message.text()) })
        page.on('pageerror', (error) => diagnostics.push(error.message))
        await page.goto(server.url)
        assert.equal(await page.getByRole('heading', { level: 1, name: 'Controlled demo' }).count(), 1)
        const button = page.getByRole('button', { name: 'Send', exact: true })
        assert.equal(await button.count(), 1)
        assert.equal(await page.locator('button').count(), 1)
        await page.keyboard.press('Tab')
        assert.equal(await button.evaluate((element) => document.activeElement === element), true)
        assert.equal(await button.evaluate((element) => getComputedStyle(element).outlineStyle), 'solid')
        await button.press('Space'); await button.click()
        assert.equal(page.url(), server.url)
        assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true)
        assert.deepEqual(diagnostics, [])
      } finally { await context.close() }
    }
    assert.equal((await readFile(resolve('demo/qa-target/page.html'), 'utf8')).includes('name="description"'), true)
  } finally { await browser.close(); await server.close() }
})

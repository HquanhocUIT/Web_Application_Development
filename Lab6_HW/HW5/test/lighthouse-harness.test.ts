import assert from 'node:assert/strict'
import { test } from 'node:test'
import { readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { request } from 'node:http'
import { chromium } from 'playwright'
import { fixture } from './fixtures.js'
import { serveLighthouseFixture, lighthouseSource } from './lighthouse-server.js'
import { reserveReportDirectory } from './report-directory.js'

test('controlled Lighthouse fixture is exact-loopback-host GET-only with stable security and crawler metadata', async (t) => {
  const server = await serveLighthouseFixture(); t.after(() => server.close())
  const page = await fetch(server.url)
  assert.equal(page.status, 200); assert.equal(await page.text(), await readFile(lighthouseSource, 'utf8'))
  assert.match(page.headers.get('content-security-policy') ?? '', /script-src 'none'/)
  assert.match(page.headers.get('content-security-policy') ?? '', /connect-src 'self'/)
  assert.equal(page.headers.get('x-content-type-options'), 'nosniff')
  assert.equal(await (await fetch(new URL('/robots.txt', server.url))).text(), 'User-agent: *\nAllow: /\n')
  for (const path of ['/../page.html', '/qa?file=private', '/outside', '/.env']) assert.equal((await fetch(new URL(path, server.url))).status, 404)
  assert.equal((await fetch(server.url, { method: 'POST' })).status, 404)
  const status = await new Promise<number | undefined>((done, fail) => {
    const req = request(server.url, { headers: { Host: 'attacker.invalid' } }, (res) => { res.resume(); done(res.statusCode) }); req.on('error', fail); req.end()
  }); assert.equal(status, 404)
})

test('Lighthouse stages reject unsafe IDs and never overwrite an existing or partial report', async (t) => {
  const { root } = await fixture(t)
  const directory = await reserveReportDirectory(root, 'fixture-run', 'before')
  const sentinel = join(directory, 'sentinel.json'); await writeFile(sentinel, 'actual prior evidence')
  await assert.rejects(reserveReportDirectory(root, 'fixture-run', 'before'))
  for (const run of ['../escape', 'a/b', '..', '']) await assert.rejects(reserveReportDirectory(root, run, 'before'))
  await assert.rejects(reserveReportDirectory(root, 'safe', 'invalid'))
  assert.equal(await readFile(sentinel, 'utf8'), 'actual prior evidence')
})


test('human-approved Lighthouse fixture preserves its control and supports keyboard, focus, reflow and zero console issues', { timeout: 30000 }, async (t) => {
  // The intentionally bad original remains available for detector/demo regressions.
  assert.match(await readFile('demo/project/page.html', 'utf8'), /<button><\/button>/)
  const server = await serveLighthouseFixture(); t.after(() => server.close())
  const browser = await chromium.launch({ headless: true }); t.after(() => browser.close())
  for (const width of [320, 768, 1440]) {
    const context = await browser.newContext({ viewport: { width, height: 1000 }, reducedMotion: 'reduce' })
    try {
      const page = await context.newPage(), diagnostics: string[] = []
      page.on('console', (message) => { if (['warning', 'error'].includes(message.type())) diagnostics.push(message.text()) })
      page.on('pageerror', (error) => diagnostics.push(error.message))
      await page.goto(server.url)
      assert.equal(await page.getByRole('heading', { level: 1, name: 'Controlled demo', exact: true }).count(), 1)
      assert.equal(await page.locator('button').count(), 1)
      const button = page.getByRole('button', { name: 'Send', exact: true })
      assert.equal(await button.count(), 1)
      const box = await button.boundingBox(); assert.ok(box && box.width >= 44 && box.height >= 44)
      await page.keyboard.press('Tab')
      assert.equal(await button.evaluate((element) => document.activeElement === element), true)
      assert.equal(await button.evaluate((element) => getComputedStyle(element).outlineStyle), 'solid')
      await button.press('Space'); await button.press('Enter'); await button.click()
      assert.equal(page.url(), server.url)
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true)
      assert.ok(await page.locator('meta[name="description"]').getAttribute('content'))
      assert.match(await page.locator('meta[name="viewport"]').getAttribute('content') ?? '', /width=device-width/)
      assert.deepEqual(diagnostics, [])
    } finally { await context.close() }
  }
})

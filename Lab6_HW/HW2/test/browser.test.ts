import assert from 'node:assert/strict'
import { test } from 'node:test'
import { authorizedUrl, auditInputSchema } from '../src/domain/audit.js'
import { RouteBrowser } from '../src/infrastructure/browser.js'
import { pages } from './pages.js'

test('route authorization rejects remote, credentials, query, lookalike and non-HTTP targets', () => {
  for (const url of ['file:///tmp/file', 'http://localhost:1234/', 'http://127.0.0.1.evil.test/', 'http://user:pass@127.0.0.1/', 'http://127.0.0.1/?secret=x', 'https://example.com/']) assert.throws(() => authorizedUrl(url))
})

test('headless ARIA inspection restricts navigation and cleans up success, failure and cancellation', { timeout: 30000 }, async (t) => {
  const { origin, requests } = await pages(t)
  const browser = new RouteBrowser(new Map(['good', 'bad', 'redirect', 'empty'].map((id) => [id, `${origin}/${id}`])))
  const good = await browser.inspect(auditInputSchema.parse({ routeId: 'good' }), async (_page, observation) => observation)
  assert.ok(good.tree.some((node) => node.role === 'button' && node.named))
  assert.ok(good.tree.some((node) => node.role === 'heading' && node.level === 2))
  assert.ok(!JSON.stringify(good).includes('Send message'))
  const bad = await browser.inspect(auditInputSchema.parse({ routeId: 'bad' }), async (_page, observation) => observation)
  assert.ok(bad.tree.some((node) => node.role === 'button' && !node.named))
  assert.ok(!requests.some((request) => request.includes('blocked.png')))
  for (const routeId of ['missing', 'redirect', 'empty']) await assert.rejects(browser.inspect(auditInputSchema.parse({ routeId }), async () => true))
  await assert.rejects(browser.inspect(auditInputSchema.parse({ routeId: 'good' }), async () => { throw new Error('private fixture error') }))
  await assert.rejects(browser.inspect(auditInputSchema.parse({ routeId: 'good' }), async () => true, AbortSignal.abort()))
  assert.equal(browser.activeContexts, 0)
  assert.equal(browser.activeBrowsers, 0)
})

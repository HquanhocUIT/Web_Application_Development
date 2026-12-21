import { expect, test, type Page } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import { writeFile } from 'node:fs/promises'
import { z } from 'zod'
import { postSchema } from '../../shared/contracts.js'

const statsSchema = z.object({ subscribers: z.number(), authRequests: z.number(), notifications: z.number(), feedReads: z.number(), deltaQueries: z.array(z.string()), posts: z.number() })
async function stats(page: Page) { return statsSchema.parse(await (await page.request.get('/__fixture/stats')).json()) }
async function login(page: Page) {
  await page.goto('/')
  await page.getByLabel('Email', { exact: true }).fill('user@example.test')
  await page.getByLabel('Password', { exact: true }).fill('test-only-password')
  await page.getByRole('button', { name: 'Sign in', exact: true }).click()
  await page.getByRole('button', { name: 'Community feed', exact: true }).click()
  await expect(page.getByText('Live updates connected.', { exact: true })).toBeVisible()
}
async function share(page: Page, caption: string) {
  await page.getByLabel('Media file').setInputFiles({ name: 'realtime.png', mimeType: 'image/png', buffer: Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVQIHWP4z8DwHwAFgAI/ScLbtAAAAABJRU5ErkJggg==', 'base64') })
  await page.getByLabel('Caption', { exact: true }).fill(caption)
  await page.getByLabel('Media description').fill('A fictional red marker')
  await page.getByRole('button', { name: 'Share media', exact: true }).click()
  await expect(page.getByRole('article', { name: `Published post: ${caption}`, exact: true })).toHaveCount(1)
}
const cards = (page: Page) => page.getByRole('region', { name: 'Newsfeed' }).getByRole('article')
test.beforeEach(async ({ page }) => { await page.request.post('/__fixture/reset', { data: { realtime: true } }) })

test('real Pusher SDK delivers to two clients, reconciles event-before-ack, deduplicates hints and cleans up on logout', async ({ page, browser }, testInfo) => {
  await page.request.post('/__fixture/reset', { data: { realtime: true, saveDelayMs: 3000 } })
  const second = await browser.newContext({ baseURL: 'https://127.0.0.1:4174', ignoreHTTPSErrors: true })
  const observer = await second.newPage()
  const diagnostics: string[] = []
  let acknowledged = false
  page.on('response', (response) => { if (response.url().endsWith('/api/v2/posts') && response.request().method() === 'POST') acknowledged = true })
  for (const target of [page, observer]) {
    target.on('console', (message) => { if (['warning', 'error'].includes(message.type())) diagnostics.push(message.text()) })
    target.on('pageerror', (error) => diagnostics.push(error.message))
  }
  try {
    await login(page); await login(observer)
    await page.getByRole('button', { name: /A better kind of replay/ }).click()
    await page.getByRole('dialog').getByRole('button', { name: 'Next story' }).click()
    await page.keyboard.press('Escape')
    await expect.poll(async () => (await stats(page)).subscribers).toBe(2)
    const reads = (await stats(page)).feedReads
    await share(page, 'Fictional two-client community update')
    await expect(cards(observer)).toHaveCount(1, { timeout: 2000 })
    await expect(cards(page)).toHaveCount(1)
    await expect(cards(page).filter({ hasText: 'Pending' })).toHaveCount(0)
    expect(acknowledged).toBe(false)
    const body: unknown = await (await page.request.get('/api/v2/posts')).json()
    const saved = z.object({ items: z.array(postSchema) }).parse(body).items[0]
    if (!saved) throw new Error('Missing persisted post')
    const hint = { type: 'post.created', post: { _id: saved._id, revision: saved.revision, clientMutationId: saved.clientMutationId } }
    await page.request.post('/__fixture/hints', { data: { events: [hint, hint, hint] } })
    await expect.poll(async () => (await stats(page)).deltaQueries.length).toBeGreaterThanOrEqual(4)
    await expect(cards(page)).toHaveCount(1); await expect(cards(observer)).toHaveCount(1)
    expect((await stats(page)).feedReads).toBe(reads + 1) // only the explicit verification GET above
    expect((await stats(page)).posts).toBe(1)
    const scan = await new AxeBuilder({ page: observer }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze()
    await writeFile(testInfo.outputPath('axe-realtime-community.json'), JSON.stringify(scan, null, 2))
    expect(scan.violations).toEqual([])
    await observer.getByRole('button', { name: 'Sign out', exact: true }).click()
    await expect.poll(async () => (await stats(page)).subscribers).toBe(1)
    const denied = await observer.request.post('/api/v2/pusher/auth', { data: { socket_id: '123.456', channel_name: 'private-justice-feed' } })
    expect(denied.status()).toBe(401)
    await observer.reload()
    await observer.getByRole('button', { name: 'Community feed', exact: true }).click()
    await expect(cards(observer)).toHaveCount(1)
    expect(diagnostics).toEqual([])
  } finally { await second.close() }
})

test('WebSocket disconnect with missed posts catches up on resubscription using delta reads', async ({ page, browser }) => {
  const second = await browser.newContext({ baseURL: 'https://127.0.0.1:4174', ignoreHTTPSErrors: true })
  const observer = await second.newPage()
  try {
    await login(page); await login(observer)
    await page.request.post('/__fixture/connection', { data: { enabled: false } })
    await expect(observer.getByText('Live connection unavailable. Changes are checked periodically.')).toBeVisible()
    const reads = (await stats(page)).feedReads
    await share(page, 'A fictional update while disconnected')
    await expect(cards(page)).toHaveCount(1)
    await expect(cards(observer)).toHaveCount(0)
    await page.request.post('/__fixture/connection', { data: { enabled: true } })
    await expect(observer.getByText('Live updates connected.', { exact: true })).toBeVisible({ timeout: 15_000 })
    await expect(cards(observer)).toHaveCount(1)
    expect((await stats(page)).feedReads).toBe(reads)
  } finally { await second.close() }
})

test('periodic delta polling recovers a committed post when its notification is never published', async ({ page, browser }) => {
  await page.request.post('/__fixture/reset', { data: { realtime: true, suppressPublish: true } })
  const second = await browser.newContext({ baseURL: 'https://127.0.0.1:4174', ignoreHTTPSErrors: true })
  const observer = await second.newPage()
  try {
    await login(page); await login(observer)
    await share(page, 'A fictional update recovered by polling')
    await expect(cards(page)).toHaveCount(1)
    await expect(cards(observer)).toHaveCount(0)
    await expect(cards(observer)).toHaveCount(1, { timeout: 20_000 })
    expect((await stats(page)).notifications).toBe(0)
  } finally { await second.close() }
})

test('notification during a delayed initial snapshot is recovered without losing the watermark', async ({ page, browser }) => {
  const second = await browser.newContext({ baseURL: 'https://127.0.0.1:4174', ignoreHTTPSErrors: true })
  const observer = await second.newPage()
  let release!: () => void
  const held = new Promise<void>((done) => { release = done })
  let captured = false
  await observer.route('**/api/v2/posts?*', async (route) => { const response = await route.fetch(); captured = true; await held; await route.fulfill({ response }) })
  try {
    await login(page); await login(observer)
    await expect.poll(() => captured).toBe(true)
    await share(page, 'A fictional update during initial loading')
    await expect(cards(page)).toHaveCount(1)
    release()
    await expect(cards(observer)).toHaveCount(1)
    expect((await stats(page)).deltaQueries.some((query) => query.includes('after=0'))).toBe(true)
  } finally { release(); await second.close() }
})

test('invalid delta cursor performs one bounded snapshot reset and retains explicit rejection diagnostics', async ({ page }) => {
  await page.request.post('/__fixture/reset', { data: { realtime: true, seedPosts: 1, invalidDeltaOnce: true } })
  const diagnostics: string[] = []
  page.on('console', (message) => { if (['warning', 'error'].includes(message.type())) diagnostics.push(message.text()) })
  page.on('pageerror', (error) => diagnostics.push(error.message))
  await login(page)
  await expect.poll(async () => (await stats(page)).feedReads).toBe(2)
  await expect(cards(page)).toHaveCount(1)
  expect(diagnostics).toEqual([expect.stringMatching(/400/)] )
})

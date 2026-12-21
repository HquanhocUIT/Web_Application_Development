import { expect, test, type Page } from '@playwright/test'
import { z } from 'zod'

const statsSchema = z.object({
  signRequests: z.number(), signCalls: z.number(), saveRequests: z.number(), posts: z.number(),
  transfers: z.array(z.object({ authorization: z.string().nullable(), cookie: z.string().nullable(), contentType: z.string(), fileName: z.string(), fileSize: z.number(), accepted: z.boolean(), fieldNames: z.array(z.string()) })),
})
const tinyPng = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVQIHWP4z8DwHwAFgAI/ScLbtAAAAABJRU5ErkJggg==', 'base64')
async function stats(page: Page) { return statsSchema.parse(await (await page.request.get('/__fixture/stats')).json()) }
async function reset(page: Page, scenario = {}) { await (await page.request.post('/__fixture/reset', { data: scenario })).dispose() }
async function login(page: Page) {
  await page.goto('/')
  await page.getByLabel('Email', { exact: true }).fill('user@example.test')
  await page.getByLabel('Password', { exact: true }).fill('test-only-password')
  await page.getByRole('button', { name: 'Sign in', exact: true }).click()
  await expect(page.getByRole('button', { name: 'Sign out' })).toBeVisible()
  await expect(page.getByLabel('Media file')).toBeVisible()
  await page.getByRole('button', { name: 'Community feed', exact: true }).click()
  await expect(page.getByText(/No community posts yet/)).toBeVisible()
}
async function fill(page: Page, buffer: Buffer = tinyPng) {
  await page.getByLabel('Media file').setInputFiles({ name: 'evidence.png', mimeType: 'image/png', buffer })
  await page.getByLabel('Caption', { exact: true }).fill('Illustrative replay evidence')
  await page.getByLabel('Media description').fill('A red replay marker in an illustrative frame')
}
async function noisyPng(page: Page): Promise<Buffer> {
  const base64 = await page.evaluate(() => {
    const canvas = document.createElement('canvas'); canvas.width = 768; canvas.height = 768
    const context = canvas.getContext('2d')
    if (!context) throw new Error('Canvas unavailable')
    const image = context.createImageData(768, 768)
    for (let offset = 0; offset < image.data.length; offset += 65536) crypto.getRandomValues(image.data.subarray(offset, Math.min(offset + 65536, image.data.length)))
    for (let offset = 3; offset < image.data.length; offset += 4) image.data[offset] = 255
    context.putImageData(image, 0, 0)
    return canvas.toDataURL('image/png').split(',')[1] ?? ''
  })
  return Buffer.from(base64, 'base64')
}
async function throttle(page: Page) {
  const cdp = await page.context().newCDPSession(page)
  await cdp.send('Network.enable')
  await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 10, downloadThroughput: -1, uploadThroughput: 256 * 1024 })
}
test.beforeEach(async ({ page }) => { await reset(page) })

test('native multipart upload has intermediate byte progress, one optimistic post and no storage credentials', async ({ page }) => {
  const diagnostics: string[] = []
  page.on('console', (message) => { if (['warning', 'error'].includes(message.type())) diagnostics.push(message.text()) })
  page.on('pageerror', (error) => diagnostics.push(error.message))
  await reset(page, { saveDelayMs: 800 })
  await login(page)
  await fill(page, await noisyPng(page))
  await throttle(page)
  await page.getByRole('button', { name: 'Share media', exact: true }).click()
  const feed = page.getByRole('region', { name: 'Newsfeed' })
  await expect(feed.getByRole('article', { name: /Pending post/ })).toBeVisible()
  const progress = page.getByRole('progressbar')
  await expect.poll(async () => Number(await progress.getAttribute('value')), { timeout: 15_000 }).toBeGreaterThan(0)
  expect(Number(await progress.getAttribute('value'))).toBeLessThan(100)
  await expect(page.getByText('Media uploaded. Publishing post…')).toBeVisible({ timeout: 20_000 })
  await expect(feed.getByRole('article', { name: /Published post/ })).toBeVisible()
  await expect(feed.getByRole('article')).toHaveCount(1)
  const observed = await stats(page)
  expect(observed.posts).toBe(1)
  expect(observed.signCalls).toBe(1)
  expect(observed.transfers).toHaveLength(1)
  expect(observed.transfers[0]).toMatchObject({ authorization: null, cookie: null, fileName: 'evidence.png', accepted: true })
  expect(observed.transfers[0]?.contentType).toMatch(/^multipart\/form-data; boundary=/)
  expect(observed.transfers[0]?.fieldNames).toEqual(expect.arrayContaining(['key', 'Content-Type', 'Policy', 'file']))
  expect(observed.transfers[0]?.fileSize).toBeGreaterThan(1_000_000)
  expect(diagnostics).toEqual([])
})

test('invalid files and blank input stop before signing; signing without Firebase Bearer is 401', async ({ page }) => {
  await login(page)
  for (const file of [
    { name: 'empty.png', mimeType: 'image/png', buffer: Buffer.alloc(0) },
    { name: 'unsafe.svg', mimeType: 'image/svg+xml', buffer: Buffer.from('<svg/>') },
    { name: 'large.png', mimeType: 'image/png', buffer: Buffer.alloc(10 * 1024 * 1024 + 1) },
  ]) {
    await page.getByLabel('Media file').setInputFiles(file)
    await page.getByRole('button', { name: 'Share media', exact: true }).click()
    await expect(page.getByLabel('Media file')).toHaveAttribute('aria-invalid', 'true')
  }
  expect((await stats(page)).signCalls).toBe(0)
  const unsigned = await page.request.post('/api/v2/media/sign', { data: { contentType: 'image/png', size: 100 } })
  expect(unsigned.status()).toBe(401)
  expect((await stats(page)).signCalls).toBe(0)
})

test('expired instructions are renewed before bytes are sent', async ({ page }) => {
  await reset(page, { expiredInstructionsOnce: true })
  await login(page); await fill(page)
  await page.getByRole('button', { name: 'Share media', exact: true }).click()
  await expect(page.getByRole('article', { name: /Published post/ })).toBeVisible()
  const observed = await stats(page)
  expect(observed.signCalls).toBe(2)
  expect(observed.transfers).toHaveLength(1)
  expect(observed.posts).toBe(1)
})

for (const scenario of ['expiredStorageOnce', 'failStorageOnce', 'failSaveAfterCommitOnce'] as const) {
  test(`${scenario}: error rolls optimism back and retry persists one post`, async ({ page }, testInfo) => {
    const diagnostics: string[] = []
    const runtimeErrors: string[] = []
    page.on('console', (message) => { if (['warning', 'error'].includes(message.type())) diagnostics.push(message.text()) })
    page.on('pageerror', (error) => runtimeErrors.push(error.message))
    await reset(page, { [scenario]: true })
    await login(page); await fill(page)
    await page.getByRole('button', { name: 'Share media', exact: true }).click()
    await expect(page.getByRole('region', { name: 'Drafts to retry' })).toBeVisible()
    await expect(page.getByRole('region', { name: 'Newsfeed' }).getByRole('article')).toHaveCount(0)
    if (scenario === 'failSaveAfterCommitOnce') await expect(page.getByText('The post may already be saved.', { exact: false })).toBeVisible()
    await page.getByRole('button', { name: 'Retry upload' }).click()
    await expect(page.getByRole('article', { name: /Published post/ })).toBeVisible()
    await expect(page.getByRole('region', { name: 'Newsfeed' }).getByRole('article')).toHaveCount(1)
    const observed = await stats(page)
    expect(observed.posts).toBe(1)
    expect(observed.transfers).toHaveLength(scenario === 'failSaveAfterCommitOnce' ? 1 : 2)
    expect(observed.saveRequests).toBe(scenario === 'failSaveAfterCommitOnce' ? 2 : 1)
    expect(runtimeErrors).toEqual([])
    for (const message of diagnostics) expect(message).toMatch(/Failed to load resource:.*(403|503)/)
    await testInfo.attach('expected-http-failure-diagnostics', { body: JSON.stringify(diagnostics), contentType: 'application/json' })
  })
}

test('unauthorized signing refreshes once, rolls back without upload and can be retried after sign-in recovers', async ({ page }) => {
  await reset(page, { unauthorized: true })
  await login(page); await fill(page)
  await page.getByRole('button', { name: 'Share media', exact: true }).click()
  await expect(page.getByRole('region', { name: 'Drafts to retry' })).toBeVisible()
  const observed = await stats(page)
  expect(observed.signRequests).toBe(2)
  expect(observed.signCalls).toBe(0)
  expect(observed.transfers).toHaveLength(0)
  await reset(page)
  await page.getByRole('button', { name: 'Retry upload' }).click()
  await expect(page.getByRole('article', { name: /Published post/ })).toBeVisible()
  expect((await stats(page)).posts).toBe(1)
})

test('cancelling an active upload rolls it back; retry sends fresh FormData', async ({ page }) => {
  const diagnostics: string[] = []
  page.on('console', (message) => { if (['warning', 'error'].includes(message.type())) diagnostics.push(message.text()) })
  page.on('pageerror', (error) => diagnostics.push(error.message))
  await login(page); await fill(page, await noisyPng(page)); await throttle(page)
  await page.getByRole('button', { name: 'Share media', exact: true }).click()
  await expect.poll(async () => Number(await page.getByRole('progressbar').getAttribute('value'))).toBeGreaterThan(0)
  await page.getByRole('button', { name: 'Cancel upload' }).click()
  await expect(page.getByRole('region', { name: 'Drafts to retry' })).toBeVisible()
  expect((await stats(page)).saveRequests).toBe(0)
  await page.getByRole('button', { name: 'Retry upload' }).click()
  await expect(page.getByRole('article', { name: /Published post/ })).toBeVisible({ timeout: 25_000 })
  expect((await stats(page)).posts).toBe(1)
  expect(diagnostics).toEqual([])
})

test('logout aborts an active upload and clears private drafts before a new session', async ({ page }) => {
  const diagnostics: string[] = []
  page.on('console', (message) => { if (['warning', 'error'].includes(message.type())) diagnostics.push(message.text()) })
  page.on('pageerror', (error) => diagnostics.push(error.message))
  await login(page); await fill(page, await noisyPng(page)); await throttle(page)
  await page.getByRole('button', { name: 'Share media', exact: true }).click()
  await expect(page.getByRole('progressbar')).toBeVisible()
  await page.getByRole('button', { name: 'Sign out' }).click()
  await expect(page.getByRole('button', { name: 'Sign in', exact: true })).toBeVisible()
  await expect(page.getByRole('article')).toHaveCount(0)
  expect((await stats(page)).saveRequests).toBe(0)
  await login(page)
  await expect(page.getByRole('article')).toHaveCount(0)
  expect(diagnostics).toEqual([])
})

test('composer is keyboard reachable and responsive at narrow/mobile/tablet/desktop widths', async ({ page }) => {
  await login(page)
  await page.getByLabel('Media file').focus()
  await page.keyboard.press('Tab')
  await expect(page.getByLabel('Caption', { exact: true })).toBeFocused()
  await page.keyboard.press('Tab')
  await expect(page.getByLabel('Media description')).toBeFocused()
  for (const width of [320, 390, 768, 1440]) {
    await page.setViewportSize({ width, height: 900 })
    await expect(page.getByRole('button', { name: 'Share media', exact: true })).toBeVisible()
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true)
  }
})

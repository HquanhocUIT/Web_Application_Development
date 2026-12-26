# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: feed.spec.ts >> card toggles by keyboard and stays with stable _id after actual feed reorder
- Location: tests\browser\feed.spec.ts:36:1

# Error details

```
Error: expect(locator).toHaveAttribute(expected) failed

Locator: getByRole('article').first().getByRole('button', { name: 'Verify Evidence', exact: true })
Expected: "true"
Timeout: 5000ms
Error: element(s) not found

Call log:
  - Expect "toHaveAttribute" getByRole('article').first().getByRole('button', { name: 'Verify Evidence', exact: true }) with timeout 5000ms
  - waiting for getByRole('article').first().getByRole('button', { name: 'Verify Evidence', exact: true })

```

```yaml
- link "Skip to content":
  - /url: "#main"
- banner:
  - 'link "THE EVIDENCE FEED #JusticeForHimassTanVuu"':
    - /url: "#main"
    - strong: "THE EVIDENCE FEED #JusticeForHimassTanVuu"
  - navigation "Main":
    - link "Feed":
      - /url: "#feed"
    - link "Stories":
      - /url: "#stories"
    - link "Share media":
      - /url: "#share"
  - text: ● Fictional demo
- main:
  - paragraph: Context matters. People matter.
  - heading "Every perspective. A little more clarity." [level=1]:
    - text: Every perspective.
    - emphasis: A little more clarity.
  - paragraph: A thoughtful space to look closer, keep context and share with care.
  - paragraph: Original fictional content. Personal verification marks do not authenticate evidence.
  - region "A moment of perspective":
    - paragraph: From the community
    - heading "A moment of perspective" [level=2]
    - button "Previous story": ←
    - button "Next story": →
    - list "Fictional Stories":
      - listitem:
        - button "Fictional story · 01 Listen before sharing" [pressed]:
          - text: Fictional story · 01
          - strong: Listen before sharing
      - listitem:
        - button "Fictional story · 02 Keep the whole picture":
          - text: Fictional story · 02
          - strong: Keep the whole picture
      - listitem:
        - button "Fictional story · 03 Make room for care":
          - text: Fictional story · 03
          - strong: Make room for care
    - status: Story 1 of 3. Original fictional illustrations and voices.
  - region "Community feed":
    - paragraph: The bigger picture
    - heading "Community feed" [level=2]
    - button "Reverse order"
    - paragraph: Demo posts and local uploads. Review marks remain attached to each post while reordering.
    - article "Mira · fictional contributor":
      - heading "Mira · fictional contributor" [level=3]
      - time: Dec 1, 2026 UTC
      - text: Community
      - img "A quiet courtyard, drawn for this demo. Keeping the surroundings in frame helps a story keep its context."
      - paragraph: A quiet courtyard, drawn for this demo. Keeping the surroundings in frame helps a story keep its context.
      - button "Evidence Verified" [pressed]
      - paragraph: Personal UI mark only. This does not authenticate the evidence.
    - article "Owen · fictional contributor":
      - heading "Owen · fictional contributor" [level=3]
      - time: Nov 30, 2026 UTC
      - text: Community
      - img "An original illustration of a gathering place. Pause, read the context, and make room for another perspective."
      - paragraph: An original illustration of a gathering place. Pause, read the context, and make room for another perspective.
      - button "Verify Evidence"
      - paragraph: Personal UI mark only. This does not authenticate the evidence.
  - complementary "Participation":
    - region "Join with care":
      - paragraph: Your place in the conversation
      - heading "Join with care" [level=2]
      - paragraph: Use an existing Firebase email/password account. Sessions stay in memory.
      - text: Email
      - textbox "Email" [required]
      - text: Password
      - textbox "Password" [required]
      - button "Sign in"
    - region "Share a perspective":
      - paragraph: Add context, with care
      - heading "Share a perspective" [level=2]
      - paragraph: JPEG, PNG or WebP · up to 10 MiB. Uploaded posts stay in this tab; there is no post database.
      - text: Media file
      - button "Media file"
      - text: Caption and image description
      - textbox "Caption and image description"
      - paragraph: Describe what the image shows. This becomes the image alt text.
      - button "Upload media"
    - paragraph: A shared responsibility
    - heading "Look closer. Share kindly." [level=2]
    - paragraph: Respect privacy. Keep sources and context together. A personal mark is a reminder to review, never a claim of authenticity.
    - link "Read community Stories →":
      - /url: "#stories"
- contentinfo:
  - strong: E. / COMMUNITY IN CONTEXT
  - paragraph: Fictional demo · Original illustrations · No claims about real people
  - link "Back to top ↑":
    - /url: "#main"
```

# Test source

```ts
  1   | import { test, expect, type Page } from '@playwright/test'
  2   | import AxeBuilder from '@axe-core/playwright'
  3   | import { writeFile, readFile } from 'node:fs/promises'
  4   | import { fixtureToken } from '../fixtures/token.js'
  5   | const diagnostics = new WeakMap<Page, string[]>()
  6   | test.beforeEach(async ({ page }) => {
  7   |   const log: string[] = []; diagnostics.set(page, log)
  8   |   page.on('console', (message) => { if (['warning', 'error'].includes(message.type())) log.push(message.text()) })
  9   |   page.on('pageerror', (error) => log.push(error.message))
  10  |   await page.route('https://identitytoolkit.googleapis.com/**', async (route) => {
  11  |     const body = route.request().url().includes(':lookup') ? { users: [{ localId: 'fixture-user', email: 'demo@example.test', displayName: 'Fixture contributor', emailVerified: true, providerUserInfo: [{ providerId: 'password', email: 'demo@example.test' }] }] } : { idToken: fixtureToken, refreshToken: 'synthetic-refresh', expiresIn: '3600', localId: 'fixture-user', email: 'demo@example.test', registered: true }
  12  |     await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(body) })
  13  |   })
  14  |   await page.route('https://res.cloudinary.com/**', async (route) => route.fulfill({ status: 200, contentType: 'image/svg+xml', body: await readFile('public/media/plaza.svg', 'utf8') }))
  15  | })
  16  | test.afterEach(async ({ page }, info) => {
  17  |   const log = diagnostics.get(page) ?? []
  18  |   await writeFile(info.outputPath('browser-diagnostics.json'), JSON.stringify(log, null, 2))
  19  |   if (!info.title.includes('controlled')) expect(log).toEqual([])
  20  |   else expect(log.filter((line) => !/status of (401|403|500)/.test(line))).toEqual([])
  21  | })
  22  | async function login(page: Page) {
  23  |   await page.goto('/')
  24  |   await page.getByLabel('Email', { exact: true }).fill('demo@example.test')
  25  |   await page.getByLabel('Password', { exact: true }).fill('synthetic-password')
  26  |   await page.getByRole('button', { name: 'Sign in', exact: true }).click()
  27  |   await expect(page.getByRole('button', { name: 'Sign out' })).toBeVisible()
  28  | }
  29  | // Use a real tiny PNG for native preview decoding; original generated bytes below.
  30  | const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jRZkAAAAASUVORK5CYII=', 'base64')
  31  | async function media(page: Page) {
  32  |   await page.getByLabel('Media file').setInputFiles({ name: 'fixture.png', mimeType: 'image/png', buffer: png })
  33  |   await page.getByLabel('Caption and image description').fill('A controlled upload fixture, not live evidence.')
  34  |   await expect(page.getByRole('img', { name: 'Selected media preview' })).toBeVisible()
  35  | }
  36  | test('card toggles by keyboard and stays with stable _id after actual feed reorder', async ({ page }) => {
  37  |   await page.goto('/')
  38  |   const first = page.getByRole('article').first()
  39  |   await expect(first.getByRole('img')).toHaveAttribute('loading', 'lazy')
  40  |   const button = first.getByRole('button', { name: 'Verify Evidence', exact: true })
> 41  |   await button.focus(); await page.keyboard.press('Space'); await expect(button).toHaveAttribute('aria-pressed', 'true')
      |                                                                                  ^ Error: expect(locator).toHaveAttribute(expected) failed
  42  |   await page.getByRole('button', { name: 'Reverse order' }).click()
  43  |   await expect(page.getByRole('article').last().getByRole('button', { name: 'Evidence Verified' })).toHaveAttribute('aria-pressed', 'true')
  44  |   await page.getByRole('article').last().getByRole('button').press('Enter')
  45  |   await expect(page.getByRole('article').last().getByRole('button')).toHaveAttribute('aria-pressed', 'false')
  46  | })
  47  | test('Stories modal supports arrows Home End Tab Escape and focus restoration', async ({ page }) => {
  48  |   await page.goto('/')
  49  |   const open = page.getByRole('button', { name: /Listen before sharing/ })
  50  |   await open.focus(); await page.keyboard.press('ArrowRight'); await page.keyboard.press('End'); await page.keyboard.press('Home'); await page.keyboard.press('Enter')
  51  |   const dialog = page.getByRole('dialog'); await expect(dialog).toBeVisible()
  52  |   await expect(dialog.getByRole('button', { name: 'Close story' })).toBeFocused()
  53  |   await page.keyboard.press('Shift+Tab'); await expect(dialog.getByRole('button', { name: 'Next', exact: true })).toBeFocused()
  54  |   await page.keyboard.press('Tab'); await expect(dialog.getByRole('button', { name: 'Close story' })).toBeFocused()
  55  |   await page.keyboard.press('ArrowRight'); await expect(dialog.getByRole('heading')).toHaveText('Keep the whole picture')
  56  |   await page.keyboard.press('Escape'); await expect(dialog).not.toBeVisible(); await expect(open).toBeFocused()
  57  | })
  58  | for (const width of [320, 768, 1440]) test(`responsive AA feed and modal at ${width}px`, async ({ page }, info) => {
  59  |   await page.setViewportSize({ width, height: 1000 }); await page.goto('/')
  60  |   for (const state of ['feed', 'dialog']) {
  61  |     if (state === 'dialog') await page.getByRole('button', { name: /Listen before sharing/ }).click()
  62  |     const report = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze()
  63  |     await writeFile(info.outputPath(`axe-${state}.json`), JSON.stringify(report, null, 2)); expect(report.violations).toEqual([])
  64  |     await page.screenshot({ path: info.outputPath(`${state}.png`), fullPage: true })
  65  |   }
  66  |   await page.keyboard.press('Escape')
  67  |   expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  68  | })
  69  | test('skip link, doubled text and form errors remain accessible', async ({ page }, info) => {
  70  |   await page.setViewportSize({ width: 320, height: 900 }); await page.goto('/'); await page.keyboard.press('Tab'); await page.keyboard.press('Enter')
  71  |   await expect(page).toHaveURL(/#main$/)
  72  |   await page.evaluate(() => { document.documentElement.style.fontSize = '200%' })
  73  |   await page.getByRole('button', { name: 'Upload media' }).click(); await expect(page.getByRole('alert')).toBeVisible()
  74  |   expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  75  |   const report = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze()
  76  |   await writeFile(info.outputPath('axe-doubled-text.json'), JSON.stringify(report, null, 2)); expect(report.violations).toEqual([])
  77  | })
  78  | test('Firebase client login, direct FormData upload success and sign out using controlled services', async ({ page }) => {
  79  |   await login(page); await media(page)
  80  |   let sent = false
  81  |   await page.route('https://api.cloudinary.com/**', async (route) => {
  82  |     expect(route.request().headers()['authorization']).toBeUndefined()
  83  |     const body = route.request().postDataBuffer()?.toString() ?? ''
  84  |     expect(body).toContain('evidence-feed'); expect(body).toContain('name="signature"'); expect(body).not.toContain(fixtureToken)
  85  |     sent = true
  86  |     await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ secure_url: 'https://res.cloudinary.com/synthetic/image/upload/v1/test.png' }) })
  87  |   })
  88  |   await page.getByRole('button', { name: 'Upload media' }).click()
  89  |   await expect(page.getByText('Upload complete.', { exact: false })).toBeVisible(); expect(sent).toBe(true)
  90  |   await expect(page.getByRole('article')).toHaveCount(3)
  91  |   await page.getByRole('button', { name: 'Sign out' }).click(); await expect(page.getByRole('button', { name: 'Sign in', exact: true })).toBeVisible()
  92  | })
  93  | test('controlled storage failure rolls back pending card and retry obtains fresh signing instructions', async ({ page }) => {
  94  |   await login(page); await media(page); let signs = 0
  95  |   page.on('request', (request) => { if (request.url().endsWith('/sign-cloudinary')) signs++ })
  96  |   let attempts = 0
  97  |   await page.route('https://api.cloudinary.com/**', async (route) => { attempts++; await route.fulfill({ status: attempts === 1 ? 403 : 200, contentType: 'application/json', body: JSON.stringify({ secure_url: 'https://res.cloudinary.com/synthetic/image/upload/v1/test.png' }) }) })
  98  |   await page.getByRole('button', { name: 'Upload media' }).click(); await expect(page.getByRole('alert')).toContainText('Storage rejected')
  99  |   await expect(page.getByText('Pending upload', { exact: true })).not.toBeVisible(); await expect(page.getByRole('article')).toHaveCount(2)
  100 |   await page.getByRole('button', { name: 'Retry upload' }).click(); await expect(page.getByRole('article')).toHaveCount(3); expect(signs).toBe(2)
  101 | })
  102 | test('controlled signing401 and expired policy never begin storage upload', async ({ page }) => {
  103 |   await login(page); await media(page); let storage = 0
  104 |   page.on('request', (request) => { if (request.url().startsWith('https://api.cloudinary.com/')) storage++ })
  105 |   await page.route('**/sign-cloudinary', (route) => route.fulfill({ status: 401, contentType: 'application/json', body: '{}' }))
  106 |   await page.getByRole('button', { name: 'Upload media' }).click(); await expect(page.getByRole('alert')).toContainText('Sign in again')
  107 |   await page.unroute('**/sign-cloudinary')
  108 |   await page.route('**/sign-cloudinary', (route) => route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ timestamp: 1, folder: 'evidence-feed', signature: 'a'.repeat(40), apiKey: '123', cloudName: 'synthetic', ttl: 3600 }) }))
  109 |   await page.getByRole('button', { name: 'Retry upload' }).click(); await expect(page.getByRole('alert')).toContainText('expired'); expect(storage).toBe(0)
  110 | })
  111 | test('pending upload cancellation cleans up without adding a post', async ({ page }) => {
  112 |   await login(page); await media(page)
  113 |   await page.route('https://api.cloudinary.com/**', async (route) => { await new Promise((r) => setTimeout(r, 1000)); await route.fulfill({ status: 200, contentType: 'application/json', body: '{}' }).catch(() => {}) })
  114 |   await page.getByRole('button', { name: 'Upload media' }).click(); await expect(page.getByText('Pending upload', { exact: true })).toBeVisible()
  115 |   await page.getByRole('button', { name: 'Cancel upload' }).click(); await expect(page.getByRole('alert')).toContainText('cancelled'); await expect(page.getByRole('article')).toHaveCount(2)
  116 | })
  117 |
```

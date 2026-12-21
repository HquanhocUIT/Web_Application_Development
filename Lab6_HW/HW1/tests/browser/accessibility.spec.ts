import { expect, test, type Page, type TestInfo } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import { writeFile } from 'node:fs/promises'

async function scan(page: Page, name: string, testInfo: TestInfo) {
  const result = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze()
  await writeFile(testInfo.outputPath(`${name}.json`), JSON.stringify(result, null, 2))
  expect(result.violations, `Axe violations for ${name}`).toEqual([])
}
test.beforeEach(async ({ page }) => { await page.request.post('/__fixture/reset', { data: {} }) })

test('WCAG AA scans cover desktop/mobile demo, native story dialog and validation feedback', async ({ page }, testInfo) => {
  const diagnostics: string[] = []
  page.on('console', (message) => { if (['warning', 'error'].includes(message.type())) diagnostics.push(message.text()) })
  page.on('pageerror', (error) => diagnostics.push(error.message))
  await page.setViewportSize({ width: 1440, height: 1000 })
  await page.goto('/')
  await scan(page, 'axe-demo-desktop', testInfo)
  await page.screenshot({ path: testInfo.outputPath('desktop.png'), fullPage: true })
  await page.getByRole('button', { name: /A better kind of replay/ }).click()
  await scan(page, 'axe-story-dialog', testInfo)
  await page.getByRole('button', { name: 'Close story' }).click()
  await page.getByRole('button', { name: 'Sign in', exact: true }).click()
  await expect(page.getByLabel('Email', { exact: true })).toBeFocused()
  await scan(page, 'axe-auth-errors', testInfo)
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/')
  await page.getByRole('button', { name: 'Like post by Mira Park' }).click()
  await page.getByRole('button', { name: 'Save post by Mira Park' }).click()
  await expect(page.getByRole('button', { name: 'Like post by Mira Park' })).toHaveAttribute('aria-pressed', 'true')
  await expect(page.getByRole('button', { name: 'Save post by Mira Park' })).toHaveAttribute('aria-pressed', 'true')
  await scan(page, 'axe-demo-mobile', testInfo)
  await page.screenshot({ path: testInfo.outputPath('mobile.png'), fullPage: true })
  expect(diagnostics).toEqual([])
})

test('AA scans cover signed-in composer errors, selected media preview and backend image post', async ({ page }, testInfo) => {
  await page.goto('/')
  await page.getByLabel('Email', { exact: true }).fill('user@example.test')
  await page.getByLabel('Password', { exact: true }).fill('test-only-password')
  await page.getByRole('button', { name: 'Sign in', exact: true }).click()
  await page.getByRole('button', { name: 'Share media', exact: true }).click()
  await expect(page.getByLabel('Media file')).toBeFocused()
  await scan(page, 'axe-composer-errors', testInfo)
  const buffer = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVQIHWP4z8DwHwAFgAI/ScLbtAAAAABJRU5ErkJggg==', 'base64')
  await page.getByLabel('Media file').setInputFiles({ name: 'accessible-frame.png', mimeType: 'image/png', buffer })
  await page.getByLabel('Caption', { exact: true }).fill('A fictional community frame')
  await page.getByLabel('Media description').fill('A small illustrated red marker')
  await scan(page, 'axe-composer-preview', testInfo)
  await page.getByRole('button', { name: 'Share media', exact: true }).click()
  await expect(page.getByRole('article', { name: /Published post/ })).toHaveCount(1)
  await scan(page, 'axe-community-image-post', testInfo)
})

test('skip link, 200 percent text resize, 320px reflow and target sizes remain usable', async ({ page }) => {
  await page.goto('/')
  await page.keyboard.press('Tab')
  await expect(page.getByRole('link', { name: 'Skip to content' })).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(page.getByRole('main')).toBeFocused()
  await page.setViewportSize({ width: 1280, height: 1000 })
  await page.evaluate(() => { document.documentElement.style.fontSize = '200%' })
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true)
  expect(await page.locator('.story-tile').evaluateAll((tiles) => tiles.every((tile) => {
    const label = tile.querySelector('.story-label')?.getBoundingClientRect()
    const bounds = tile.getBoundingClientRect()
    return label && label.top >= bounds.top && label.bottom <= bounds.bottom
  }))).toBe(true)
  await page.evaluate(() => { document.documentElement.style.fontSize = '' })
  for (const width of [320, 390, 768, 1440]) {
    await page.setViewportSize({ width, height: 900 })
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true)
    const buttons = page.getByRole('button')
    for (const button of await buttons.all()) {
      if (!(await button.isVisible())) continue
      const box = await button.boundingBox()
      expect(box && box.width >= 24 && box.height >= 24).toBeTruthy()
    }
  }
})

import { expect, test } from '@playwright/test'

test('Stories viewer has native modal focus, keyboard navigation and returns focus on Escape', async ({ page }) => {
  const diagnostics: string[] = []
  page.on('console', (message) => { if (['warning', 'error'].includes(message.type())) diagnostics.push(message.text()) })
  page.on('pageerror', (error) => diagnostics.push(error.message))
  await page.goto('/')
  const opener = page.getByRole('button', { name: 'Open story: A better kind of replay' })
  await opener.focus(); await page.keyboard.press('Enter')
  const viewer = page.getByRole('dialog')
  await expect(viewer).toBeVisible()
  await expect(viewer.getByRole('button', { name: 'Close story' })).toBeFocused()
  await page.keyboard.press('ArrowRight')
  await expect(viewer.getByRole('heading')).toHaveText('Made at the kitchen table')
  await page.keyboard.press('Shift+Tab')
  await expect(viewer.getByRole('button', { name: 'Next story' })).toBeFocused()
  await page.keyboard.press('Tab')
  await expect(viewer.getByRole('button', { name: 'Close story' })).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(viewer).not.toBeVisible()
  await expect(opener).toBeFocused()
  expect(diagnostics).toEqual([])
})

test('story strip works at narrow widths and respects reduced motion without page overflow', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  for (const width of [320, 390, 768, 1440]) {
    await page.setViewportSize({ width, height: 900 })
    await expect(page.getByRole('heading', { name: 'Community stories' })).toBeVisible()
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true)
  }
})

import { expect, test } from '@playwright/test'

test('createRoot mounts the setup screen without console warnings', async ({ page }) => {
  const diagnostics: string[] = []
  page.on('console', (message) => {
    if (['warning', 'error'].includes(message.type())) diagnostics.push(message.text())
  })
  page.on('pageerror', (error) => diagnostics.push(error.message))
  await page.goto('/')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('#JusticeForHimassTanVuu')
  await expect(page.getByRole('main')).toBeVisible()
  expect(diagnostics).toEqual([])
})

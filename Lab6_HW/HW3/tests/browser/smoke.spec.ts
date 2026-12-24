import { expect } from '@playwright/test'
import { test } from './fixtures'

test('production entry renders without console diagnostics', async ({ page }) => {
  const diagnostics: string[] = []
  page.on('console', (message) => { if (['error', 'warning'].includes(message.type())) diagnostics.push(message.text()) })
  page.on('pageerror', (error) => diagnostics.push(error.message))
  await page.goto('/')
  await expect(page.getByRole('heading', { name: 'Man Dan FC', exact: true })).toBeVisible()
  expect(diagnostics).toEqual([])
})

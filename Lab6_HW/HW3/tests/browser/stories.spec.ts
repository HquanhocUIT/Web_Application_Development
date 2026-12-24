import { expect } from '@playwright/test'
import { test } from './fixtures'
import { readFileSync } from 'node:fs'
import { normalizeSnapshot } from '../../src/domain/contracts'

const demo = normalizeSnapshot(JSON.parse(readFileSync('public/demo/football.json', 'utf8')))
test('native Story dialog supports keyboard navigation, trapping, Escape and focus return', async ({ page }) => {
  await page.goto('/')
  const first = page.getByRole('button', { name: /Still here\. Still singing\./ })
  await first.focus()
  await page.keyboard.press('End')
  await expect(page.getByRole('button', { name: /Find the small wins\./ })).toBeFocused()
  await page.keyboard.press('Home')
  await expect(first).toBeFocused()
  await page.keyboard.press('Enter')
  const dialog = page.getByRole('dialog')
  await expect(dialog).toBeVisible()
  await expect(page.getByRole('button', { name: 'Close story' })).toBeFocused()
  await page.keyboard.press('Shift+Tab')
  await expect(dialog.getByRole('button', { name: 'Next story' })).toBeFocused()
  await page.keyboard.press('Tab')
  await expect(page.getByRole('button', { name: 'Close story' })).toBeFocused()
  await page.keyboard.press('ArrowRight')
  await expect(dialog.getByRole('heading')).toHaveText('The scarf stays on.')
  await page.keyboard.press('Escape')
  await expect(dialog).not.toBeVisible()
  await expect(first).toBeFocused()
})
test('an active Story disappears safely after match-finality correction', async ({ page }) => {
  let data = structuredClone(demo)
  await page.route('**/demo/football.json', (route) => route.fulfill({ json: data }))
  await page.clock.install()
  await page.goto('/')
  await page.getByRole('button', { name: /Still here\. Still singing\./ }).click()
  await expect(page.getByRole('dialog')).toBeVisible()
  data = { ...data, version: data.version + 1, matches: data.matches.map((match) => match.id === 'match-8' ? { ...match, status: 'postponed', score: null, revision: match.revision + 1 } : match) }
  await page.clock.fastForward(30_001)
  await expect(page.getByRole('dialog')).not.toBeVisible()
  await expect(page.getByRole('button', { name: /Still here\. Still singing\./ })).toHaveCount(0)
  await expect(page.getByRole('button', { name: /The scarf stays on\./ })).toBeFocused()
})

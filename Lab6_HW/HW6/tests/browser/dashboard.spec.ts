import { expect } from '@playwright/test'
import { test } from './fixtures'
import { readFileSync } from 'node:fs'
import { normalizeSnapshot } from '../../src/domain/contracts'

const demo = normalizeSnapshot(JSON.parse(readFileSync('public/demo/football.json', 'utf8')))

test('dashboard consumes refreshed corrections without incrementing duplicate losses', async ({ page }) => {
  let data = structuredClone(demo)
  await page.route('**/demo/football.json', (route) => route.fulfill({ json: data }))
  await page.goto('/')
  await expect(page.getByTestId('streak-count')).toHaveText('3')
  await expect(page.getByText('Down 1 place', { exact: true })).toBeVisible()
  await page.getByRole('button', { name: 'All', exact: true }).click()
  await expect(page.getByText('Full time', { exact: true })).toHaveCount(8)
  data = structuredClone(demo)
  data.version++
  const latest = data.matches.find((match) => match.id === 'match-8')
  if (!latest) throw new Error('Missing fixture match')
  latest.revision++
  latest.score = { home: 2, away: 2 }
  await page.getByRole('button', { name: 'Refresh football data' }).click()
  await expect(page.getByTestId('streak-count')).toHaveText('0')
  await page.getByRole('button', { name: 'Refresh football data' }).click()
  await expect(page.getByTestId('streak-count')).toHaveText('0')
})
test('empty, malformed and loading states do not display invented zero results', async ({ page }) => {
  await page.route('**/demo/football.json', async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 350))
    await route.fulfill({ json: { ...demo, matches: [], table: null, reference: null, stories: [], historyComplete: false } })
  })
  await page.goto('/')
  await expect(page.getByText('Getting the matchday picture…')).toBeVisible()
  await expect(page.getByTestId('streak-count')).toHaveText('—')
  await expect(page.getByText('No completed matches yet.', { exact: false })).toBeVisible()
  await expect(page.getByText('Reference unavailable')).toBeVisible()
  await page.unroute('**/demo/football.json')
  await page.route('**/demo/football.json', (route) => route.fulfill({ json: { invalid: true } }))
  await page.reload()
  await expect(page.getByRole('alert')).toContainText('failed validation')
  await expect(page.getByText('The feed is taking a breather')).toBeVisible()
  await expect(page.getByTestId('streak-count')).toHaveCount(0)
})

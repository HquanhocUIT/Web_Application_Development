import { expect, type Page, type TestInfo } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import { writeFile } from 'node:fs/promises'
import { test } from './fixtures'
import { readFileSync } from 'node:fs'
import { normalizeSnapshot } from '../../src/domain/contracts'

async function scan(page: Page, name: string, info: TestInfo) {
  const result = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze()
  await writeFile(info.outputPath(`${name}.json`), JSON.stringify(result, null, 2))
  expect(result.violations, `axe AA findings: ${name}`).toEqual([])
}
for (const width of [320, 390, 768, 1440]) {
  test(`responsive AA dashboard and story dialog at ${width}px`, async ({ page }, info) => {
    await page.setViewportSize({ width, height: 1000 })
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/')
    await expect(page.getByTestId('streak-count')).toHaveText('3')
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
    await scan(page, 'axe-dashboard', info)
    await page.screenshot({ path: info.outputPath('dashboard.png'), fullPage: true })
    for (const button of await page.getByRole('button').all()) {
      if (!await button.isVisible()) continue
      const box = await button.boundingBox()
      expect(box && box.width >= 24 && box.height >= 24).toBeTruthy()
    }
    await page.getByRole('button', { name: /Still here\. Still singing\./ }).click()
    await scan(page, 'axe-story-dialog', info)
    const dialog = page.getByRole('dialog')
    expect(await dialog.evaluate((element) => element.scrollWidth <= element.clientWidth)).toBe(true)
    await page.screenshot({ path: info.outputPath('story-dialog.png') })
    await page.keyboard.press('Escape')
    await expect(dialog).not.toBeVisible()
  })
}
test('skip link, actual doubled text, horizontal table keyboard access and reflow', async ({ page }, info) => {
  await page.setViewportSize({ width: 1280, height: 1000 })
  await page.goto('/')
  await expect(page.getByTestId('streak-count')).toHaveText('3')
  await page.keyboard.press('Tab')
  await expect(page.getByRole('link', { name: 'Skip to matchday' })).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(page.getByRole('main')).toBeFocused()
  const font = await page.locator('.masthead-copy').evaluate((node) => parseFloat(getComputedStyle(node).fontSize))
  await page.evaluate(() => { document.documentElement.style.fontSize = '200%' })
  const enlarged = await page.locator('.masthead-copy').evaluate((node) => parseFloat(getComputedStyle(node).fontSize))
  expect(enlarged).toBeCloseTo(font * 2)
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  await scan(page, 'axe-doubled-text', info)
  await page.screenshot({ path: info.outputPath('doubled-text.png'), fullPage: true })
  await page.evaluate(() => { document.documentElement.style.fontSize = '' })
  await page.setViewportSize({ width: 320, height: 900 })
  const table = page.getByRole('region', { name: 'Scrollable official league standings' })
  await table.focus()
  await expect(table).toBeFocused()
  await page.keyboard.press('ArrowRight')
  await expect.poll(() => table.evaluate((node) => node.scrollLeft)).toBeGreaterThan(0)
})

test('long provider names and large partial loss runs stay within the mobile page', async ({ page }) => {
  const data = normalizeSnapshot(JSON.parse(readFileSync('public/demo/football.json', 'utf8')))
  const sourceMatch = data.matches[0]
  if (!sourceMatch) throw new Error('Missing test match')
  const stress = { ...data, historyComplete: false, table: null, reference: null, stories: [],
    team: { ...data.team, name: 'A'.repeat(100) },
    matches: Array.from({ length: 300 }, (_, i) => ({ ...sourceMatch, id: `stress-${i}`, sequence: i, score: { home: 0, away: 1 } })) }
  await page.route('**/demo/football.json', (route) => route.fulfill({ json: stress }))
  await page.setViewportSize({ width: 320, height: 900 })
  await page.goto('/')
  await expect(page.getByTestId('streak-count')).toHaveText('≥300')
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  const count = await page.getByTestId('streak-count').boundingBox()
  const card = await page.locator('.streak-card').boundingBox()
  expect(count && card && count.x >= card.x && count.x + count.width <= card.x + card.width).toBeTruthy()
})

test('validation error feedback and empty state have no automated AA violations', async ({ page }, info) => {
  await page.route('**/demo/football.json', (route) => route.fulfill({ json: { invalid: true } }))
  await page.goto('/')
  await expect(page.getByRole('alert')).toBeVisible()
  await scan(page, 'axe-feed-error', info)
})

test('review computed contrast for short glyphs and decorative-background incomplete findings', async ({ page }, info) => {
  await page.setViewportSize({ width: 1440, height: 1000 })
  await page.goto('/')
  await expect(page.getByTestId('streak-count')).toHaveText('3')
  const selectors = ['.streak-value > span', '.streak-footer > span:first-child', '#delta-title',
    'article[aria-labelledby="position-title"] .metric-value strong', 'article[aria-labelledby="position-title"] .metric-detail',
    '#standings .eyebrow', '.crest', '.crest > span', '.league-mark', '.club-dot']
  const reviews = []
  function rgb(value: string): number[] {
    const components = value.match(/[\d.]+/g)?.slice(0, 3).map(Number)
    if (!components || components.length !== 3) throw new Error(`Unexpected computed color: ${value}`)
    return components
  }
  function luminance(values: number[]) {
    return values.map((v) => v / 255).map((v) => v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4).reduce((sum, v, i) => sum + v * ([0.2126, 0.7152, 0.0722][i] ?? 0), 0)
  }
  for (const selector of selectors) {
    for (const node of await page.locator(selector).all()) {
      const colors = await node.evaluate((element) => {
        const style = getComputedStyle(element)
        let parent: Element | null = element
        let background = style.backgroundColor
        while (parent && ['transparent', 'rgba(0, 0, 0, 0)'].includes(background)) {
          parent = parent.parentElement
          if (parent) background = getComputedStyle(parent).backgroundColor
        }
        return { foreground: style.color, background, size: parseFloat(style.fontSize), weight: parseInt(style.fontWeight), pitch: !!element.closest('.streak-card') }
      })
      const foreground = luminance(rgb(colors.foreground))
      const backgroundRgb = rgb(colors.background)
      // The pitch has white strokes at opacity .09. Use their brightest composite.
      const background = luminance(colors.pitch ? backgroundRgb.map((v) => v * 0.91 + 255 * 0.09) : backgroundRgb)
      const ratio = (Math.max(foreground, background) + 0.05) / (Math.min(foreground, background) + 0.05)
      const required = colors.size >= 24 || (colors.size >= 18.66 && colors.weight >= 700) ? 3 : 4.5
      reviews.push({ selector, ...colors, contrastRatio: ratio, required })
      expect(ratio, `${selector} computed contrast`).toBeGreaterThanOrEqual(required)
    }
  }
  await writeFile(info.outputPath('contrast-review.json'), JSON.stringify(reviews, null, 2))
})

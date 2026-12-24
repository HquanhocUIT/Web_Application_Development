import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { readFileSync } from 'node:fs'
import { afterEach, expect, test } from 'vitest'
import { normalizeSnapshot } from '../domain/contracts'
import { eligibleStories } from '../domain/stories'
import { Stories } from './Stories'

const data = normalizeSnapshot(JSON.parse(readFileSync('public/demo/football.json', 'utf8')))
const stories = eligibleStories(data)
afterEach(cleanup)
test('selection is interactive, pressed and keyboard navigable without autoplay', () => {
  render(<Stories stories={stories} demo />)
  const first = screen.getByRole('button', { name: 'Read story: Still here. Still singing.' })
  expect(first.getAttribute('aria-pressed')).toBe('true')
  fireEvent.click(screen.getByRole('button', { name: 'Select next story' }))
  expect(first.getAttribute('aria-pressed')).toBe('false')
  first.focus()
  fireEvent.keyDown(first, { key: 'End' })
  expect(document.activeElement?.getAttribute('aria-label')).toBe('Read story: Find the small wins.')
  fireEvent.keyDown(document.activeElement ?? first, { key: 'Home' })
  expect(document.activeElement).toBe(first)
  fireEvent.keyDown(first, { key: 'ArrowLeft' })
  expect(document.activeElement?.getAttribute('aria-label')).toBe('Read story: Find the small wins.')
})
test('corrections and season/team mismatch remove ineligible Stories', () => {
  expect(stories).toHaveLength(3)
  expect(eligibleStories({ ...data, matches: data.matches.map((m) => ({ ...m, status: 'postponed' })) })).toHaveLength(0)
  expect(eligibleStories({ ...data, season: '2027-28' })).toHaveLength(0)
  expect(eligibleStories({ ...data, team: { ...data.team, id: 'other' } })).toHaveLength(0)
})
test('empty Stories retain semantic status and disabled controls', () => {
  render(<Stories stories={[]} demo />)
  expect(screen.getByRole('status').textContent).toContain('No post-match reactions')
  expect(screen.getByRole('button', { name: 'Select next story' }).hasAttribute('disabled')).toBe(true)
})
test('untrusted text renders as text; feed cannot introduce image URLs or markup', () => {
  const first = stories[0]
  if (!first) throw new Error('Missing fixture story')
  const view = render(<Stories stories={[{ ...first, title: '<img src=x onerror=alert(1)>' }]} demo />)
  expect(view.container.querySelector('img')).toBeNull()
  expect(screen.getByRole('button', { name: 'Read story: <img src=x onerror=alert(1)>' })).toBeTruthy()
})

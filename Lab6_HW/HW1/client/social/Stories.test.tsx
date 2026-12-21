import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, expect, test } from 'vitest'
import { Stories } from './Stories.js'
import { demoStories } from './demo.js'

afterEach(cleanup)
test('story controls cycle selected pressed state and announce the current item without autoplay', () => {
  render(<Stories />)
  const first = screen.getByRole('button', { name: `${demoStories[0]?.author.initials} ${demoStories[0]?.title} ${demoStories[0]?.author.name}` })
  expect(first.getAttribute('aria-pressed')).toBe('true')
  fireEvent.click(screen.getByRole('button', { name: 'Next story' }))
  expect(first.getAttribute('aria-pressed')).toBe('false')
  expect(screen.getByRole('status').textContent).toContain('Story 2 of 4')
  fireEvent.click(screen.getByRole('button', { name: 'Previous story' }))
  fireEvent.click(screen.getByRole('button', { name: 'Previous story' }))
  expect(screen.getByRole('status').textContent).toContain('Story 4 of 4')
})
test('keyboard arrows/Home/End move selection and focus, while empty stories remain accessible', () => {
  const view = render(<Stories />)
  const first = screen.getByRole('button', { name: `${demoStories[0]?.author.initials} ${demoStories[0]?.title} ${demoStories[0]?.author.name}` })
  first.focus()
  fireEvent.keyDown(first, { key: 'End' })
  expect(document.activeElement?.textContent?.trim()).toBe(`${demoStories[3]?.author.initials} ${demoStories[3]?.title} ${demoStories[3]?.author.name}`)
  fireEvent.keyDown(document.activeElement ?? first, { key: 'Home' })
  expect(document.activeElement).toBe(first)
  view.unmount()
  render(<Stories stories={[]} />)
  expect(screen.getAllByRole('status').some((node) => node.textContent?.includes('No stories'))).toBe(true)
  expect((screen.getByRole('button', { name: 'Next story' }) as HTMLButtonElement).disabled).toBe(true)
})

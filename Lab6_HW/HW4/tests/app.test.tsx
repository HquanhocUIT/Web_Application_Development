// @vitest-environment jsdom
import { afterEach, expect, it } from 'vitest'
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { App } from '../src/App.js'
afterEach(cleanup)
it('keeps verification state with a post when the actual newsfeed reverses', () => {
  render(<App />)
  const first = screen.getAllByRole('article')[0]!
  fireEvent.click(within(first).getByRole('button', { name: 'Verify Evidence' }))
  fireEvent.click(screen.getByRole('button', { name: 'Reverse order' }))
  expect(within(screen.getAllByRole('article')[1]!).getByRole('button', { name: 'Evidence Verified' }).getAttribute('aria-pressed')).toBe('true')
})
it('shows unconfigured auth honestly and validates/focuses the media input', () => {
  render(<App />)
  expect(screen.getByRole('button', { name: 'Sign in' }).hasAttribute('disabled')).toBe(true)
  fireEvent.click(screen.getByRole('button', { name: 'Upload media' }))
  expect(screen.getByRole('alert').textContent).toContain('Choose a JPEG')
  expect(document.activeElement).toBe(screen.getByLabelText('Media file'))
})
it('moves the Stories selection using semantic controls without autoplay', () => {
  render(<App />)
  fireEvent.click(screen.getByRole('button', { name: 'Next story' }))
  expect(screen.getByRole('status').textContent).toContain('Story 2 of 3')
})

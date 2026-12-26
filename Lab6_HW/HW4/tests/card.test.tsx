// @vitest-environment jsdom
import { afterEach, expect, it } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { EvidencePostCard, postSchema, type Post } from '../src/components/EvidencePostCard.js'
afterEach(cleanup)
const post: Post = { _id: 'one', username: 'Mira, fictional contributor', caption: 'An original fictional courtyard scene.', createdAt: '2026-12-01T12:00:00Z', mediaUrl: '/media/courtyard.svg' }
it('renders semantic exact contract, caption alt, lazy image and formatted time', () => {
  render(<EvidencePostCard post={post} />)
  expect(screen.getByRole('article').querySelector('time')?.dateTime).toBe(post.createdAt)
  expect(screen.getByRole('img').getAttribute('alt')).toBe(post.caption)
  expect(screen.getByRole('img').getAttribute('loading')).toBe('lazy')
  expect(screen.getByText(/Dec 1, 2026/)).toBeTruthy()
  const button = screen.getByRole('button', { name: 'Verify Evidence' })
  expect(button.getAttribute('aria-pressed')).toBe('false'); fireEvent.click(button)
  expect(screen.getByRole('button', { name: 'Evidence Verified' }).getAttribute('aria-pressed')).toBe('true')
  fireEvent.click(button); expect(button.getAttribute('aria-pressed')).toBe('false')
})
it('preserves local state with stable parent _id keys across reorder', () => {
  const second = { ...post, _id: 'two', username: 'Other contributor' }
  const list = (posts: Post[]) => posts.map((item) => <EvidencePostCard key={item._id} post={item} />)
  const view = render(<>{list([post, second])}</>); fireEvent.click(screen.getAllByRole('button')[0]!)
  view.rerender(<>{list([second, post])}</>); expect(screen.getAllByRole('button')[1]?.getAttribute('aria-pressed')).toBe('true')
})
it('escapes untrusted text, validates unsafe media and handles preview failure', () => {
  render(<EvidencePostCard post={{ ...post, caption: '<script>bad()</script>' }} />)
  expect(document.querySelector('script')).toBeNull(); fireEvent.error(screen.getByRole('img'))
  expect(screen.getByRole('status').textContent).toContain('unavailable')
  expect(postSchema.safeParse({ ...post, mediaUrl: 'javascript:alert(1)' }).success).toBe(false)
})

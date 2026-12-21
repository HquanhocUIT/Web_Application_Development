import { useState } from 'react'
import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { afterEach, expect, test, vi } from 'vitest'
import { AuthProvider } from '../auth/AuthProvider.js'
import { Newsfeed } from './Newsfeed.js'
import { createFeedApi, mergeFeedPosts, type FeedApi } from './feed-api.js'
import type { FeedMode } from './contracts.js'
import type { FeedResponse, Post } from '../../shared/contracts.js'

afterEach(cleanup)
const loadAdapter = async () => null
function post(number = 1): Post {
  return { _id: number.toString(16).padStart(24, '0'), authorUid: 'member', clientMutationId: `12345678-1234-4234-8234-${number.toString().padStart(12, '0')}`, caption: `Community post ${number}`, altText: 'An illustrative frame', mediaUrl: 'https://cdn.example.test/image.png', contentType: 'image/png', size: 10, revision: number, createdAt: `2026-12-21T00:00:0${number}.000Z`, updatedAt: `2026-12-21T00:00:0${number}.000Z` }
}
function renderFeed(api: FeedApi, added: readonly Post[] = []) {
  function Host() { const [mode, setMode] = useState<FeedMode>('demo'); return <AuthProvider loadAdapter={loadAdapter}><Newsfeed mode={mode} setMode={setMode} api={api} snapshot={{ drafts: [], posts: added }} /></AuthProvider> }
  return render(<Host />)
}

test('demo feed is explicit, does not read the API, and Like/Save/search/category controls work', async () => {
  const list = vi.fn<FeedApi['list']>()
  renderFeed({ list })
  const feed = screen.getByRole('region', { name: 'Newsfeed' })
  expect(within(feed).getAllByRole('article')).toHaveLength(3)
  expect(list).not.toHaveBeenCalled()
  const like = within(feed).getByRole('button', { name: 'Like post by Mira Park' })
  fireEvent.click(like)
  expect(like.getAttribute('aria-pressed')).toBe('true')
  fireEvent.click(within(feed).getByRole('button', { name: 'Save post by Mira Park' }))
  fireEvent.click(within(feed).getByRole('button', { name: 'Saved' }))
  expect(within(feed).getAllByRole('article')).toHaveLength(1)
  fireEvent.click(within(feed).getByRole('button', { name: 'Creativity' }))
  expect(within(feed).getByRole('article').textContent).toContain('Theo Lane')
  fireEvent.change(within(feed).getByRole('searchbox'), { target: { value: 'not-found' } })
  fireEvent.click(within(feed).getByRole('button', { name: 'Search posts' }))
  expect(within(feed).queryAllByRole('article')).toHaveLength(0)
  expect(within(feed).getByText(/No posts match/)).toBeTruthy()
  await act(async () => {})
})

test('community feed loads more without duplicates, merges upload acknowledgement and preserves pressed state', async () => {
  const list = vi.fn<FeedApi['list']>().mockResolvedValueOnce({ items: [post(2), post(1)], nextCursor: 'abc', syncCursor: '2' })
    .mockResolvedValueOnce({ items: [post(1)], nextCursor: null, syncCursor: '2' })
  renderFeed({ list }, [post(2)])
  fireEvent.click(screen.getByRole('button', { name: 'Community feed' }))
  await waitFor(() => expect(screen.getAllByRole('article')).toHaveLength(2))
  const first = screen.getAllByRole('article')[0]
  expect(first?.textContent).toContain('Community post 2')
  if (!first) throw new Error('Missing first post')
  const like = within(first).getByRole('button', { name: 'Like post by Community member' })
  fireEvent.click(like)
  fireEvent.click(screen.getByRole('button', { name: 'Load more posts' }))
  await waitFor(() => expect(screen.queryByRole('button', { name: 'Load more posts' })).toBeNull())
  expect(screen.getAllByRole('article')).toHaveLength(2)
  expect(like.getAttribute('aria-pressed')).toBe('true')
  expect(list.mock.calls.map(([cursor]) => cursor)).toEqual([null, 'abc'])
})

test('refresh preserves local Like state for a backend-only card while replacing the snapshot', async () => {
  const list = vi.fn<FeedApi['list']>().mockResolvedValue({ items: [post(1)], nextCursor: null, syncCursor: '1' })
  renderFeed({ list })
  fireEvent.click(screen.getByRole('button', { name: 'Community feed' }))
  const card = await screen.findByRole('article')
  const like = within(card).getByRole('button', { name: 'Like post by Community member' })
  fireEvent.click(like)
  fireEvent.click(screen.getByRole('button', { name: 'Refresh feed' }))
  await waitFor(() => expect(list).toHaveBeenCalledTimes(2))
  await waitFor(() => expect(screen.queryByText(/Loading community posts/)).toBeNull())
  expect(screen.getByRole('article')).toBe(card)
  expect(like.getAttribute('aria-pressed')).toBe('true')
})

test('failed community read has explicit retry and does not substitute demo posts', async () => {
  const list = vi.fn<FeedApi['list']>().mockRejectedValueOnce(new Error('private server detail'))
    .mockResolvedValueOnce({ items: [], nextCursor: null, syncCursor: '0' })
  renderFeed({ list })
  fireEvent.click(screen.getByRole('button', { name: 'Community feed' }))
  expect((await screen.findByRole('alert')).textContent).not.toContain('private server detail')
  expect(screen.queryAllByRole('article')).toHaveLength(0)
  fireEvent.click(screen.getByRole('button', { name: 'Try again' }))
  await screen.findByText(/No community posts yet/)
})

test('switching source aborts an in-flight read and ignores its late response', async () => {
  let complete: (value: FeedResponse) => void = () => {}
  const response = new Promise<FeedResponse>((resolve) => { complete = resolve })
  const list = vi.fn<FeedApi['list']>().mockImplementation(() => response)
  renderFeed({ list })
  fireEvent.click(screen.getByRole('button', { name: 'Community feed' }))
  await waitFor(() => expect(list).toHaveBeenCalledOnce())
  const signal = list.mock.calls[0]?.[1]
  fireEvent.click(screen.getByRole('button', { name: 'Demo feed' }))
  expect(signal?.aborted).toBe(true)
  await act(async () => { complete({ items: [post()], nextCursor: null, syncCursor: '1' }); await response })
  expect(screen.getAllByRole('article')).toHaveLength(3)
  expect(screen.queryByText('Community post 1')).toBeNull()
})

test('feed adapter encodes bounded cursors, omits credentials and rejects malformed API records', async () => {
  const fetcher = vi.fn<typeof fetch>().mockResolvedValueOnce(new Response(JSON.stringify({ items: [post()], nextCursor: null, syncCursor: '1' })))
    .mockResolvedValueOnce(new Response(JSON.stringify({ items: [{ ...post(), mediaUrl: 'javascript:alert(1)' }], nextCursor: null, syncCursor: '1' })))
  const api = createFeedApi('', fetcher)
  const signal = new AbortController().signal
  await expect(api.list('abc', signal)).resolves.toMatchObject({ items: [post()] })
  expect(fetcher.mock.calls[0]?.[0]).toBe('/api/v2/posts?limit=5&cursor=abc')
  expect(fetcher.mock.calls[0]?.[1]?.credentials).toBe('omit')
  expect(fetcher.mock.calls[0]?.[1]?.headers).toBeUndefined()
  await expect(api.list(null, signal)).rejects.toThrow(/invalid data/)
  await expect(api.list('../bad', signal)).rejects.toThrow()
  expect(fetcher).toHaveBeenCalledTimes(2)
  expect(mergeFeedPosts([post(1)], [post(2), { ...post(1), revision: 4 }], [post(1)]).map((entry) => entry.revision)).toEqual([2, 4])
})

test('oversized programmatic search is rejected with associated feedback and no API call', async () => {
  const list = vi.fn<FeedApi['list']>()
  renderFeed({ list })
  const input = screen.getByRole('searchbox')
  fireEvent.change(input, { target: { value: 'x'.repeat(101) } })
  fireEvent.click(screen.getByRole('button', { name: 'Search posts' }))
  expect(screen.getByRole('alert').textContent).toContain('100 characters')
  expect(input.getAttribute('aria-invalid')).toBe('true')
  expect(input.getAttribute('aria-describedby')).toBeTruthy()
  expect(screen.getAllByRole('article')).toHaveLength(3)
  expect(list).not.toHaveBeenCalled()
  await act(async () => {})
})

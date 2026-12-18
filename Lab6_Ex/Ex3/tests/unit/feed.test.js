import { expect, test } from 'vitest'
import { mergePostsById, showPosts } from '../../../Ex1/frontend/posts.js'

test('two feed deliveries with the same _id render one post with the latest metadata', () => {
  const feed = new Map()
  const container = document.createElement('div')
  const first = { _id: 'post-1', title: 'Original title', content: 'Caption' }
  for (const event of [first, { ...first, title: 'Updated title' }]) {
    mergePostsById(feed, [event])
    showPosts(container, [...feed.values()])
  }

  expect(container.querySelectorAll('article')).toHaveLength(1)
  expect(container.querySelector('h3').textContent).toBe('Updated title')
  mergePostsById(feed, [{ id: 'post-1', title: 'Fetched title', content: 'Caption' }])
  showPosts(container, [...feed.values()])
  expect(container.querySelectorAll('article')).toHaveLength(1)
  expect(container.querySelector('h3').textContent).toBe('Fetched title')
})

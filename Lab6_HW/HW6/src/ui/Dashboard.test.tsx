import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { readFileSync } from 'node:fs'
import { afterEach, expect, test, vi } from 'vitest'
import { Dashboard } from './Dashboard'
import { initialFeed, type FeedState } from '../application/feed'
import { normalizeSnapshot } from '../domain/contracts'
import { snapshot } from '../domain/test-helpers'

afterEach(cleanup)
const demo = normalizeSnapshot(JSON.parse(readFileSync('public/demo/football.json', 'utf8')))
function show(state: Partial<FeedState> = {}) {
  const refresh = vi.fn()
  render(<Dashboard state={{ ...initialFeed, status: 'ready', data: demo, ...state }} onRefresh={refresh} refreshMs={30_000} mode="demo" />)
  return refresh
}
test('renders actual streak/rank/delta and fictional provenance', () => {
  const refresh = show()
  expect(screen.getByTestId('streak-count').textContent).toBe('3')
  expect(screen.getByText('Second from bottom')).toBeTruthy()
  expect(screen.getByText('Down 1 place')).toBeTruthy()
  expect(screen.getByText(/Fictional clubs, results/)).toBeTruthy()
  expect(screen.getAllByRole('row')).toHaveLength(7)
  fireEvent.click(screen.getByRole('button', { name: 'Refresh football data' }))
  expect(refresh).toHaveBeenCalledTimes(1)
})
test('result controls expose pressed state and show all eight final matches', () => {
  show()
  const all = screen.getByRole('button', { name: /^All$/ })
  expect(all.getAttribute('aria-pressed')).toBe('false')
  fireEvent.click(all)
  expect(all.getAttribute('aria-pressed')).toBe('true')
  expect(screen.getAllByText('Full time')).toHaveLength(8)
})
test('empty complete history is zero; unknown is not zero; missing reference is not unchanged', () => {
  show({ data: snapshot() })
  expect(screen.getByTestId('streak-count').textContent).toBe('0')
  expect(screen.getByText(/No completed matches yet/)).toBeTruthy()
  expect(screen.getByText('Reference unavailable')).toBeTruthy()
  cleanup()
  show({ data: snapshot({ historyComplete: false }) })
  expect(screen.getByTestId('streak-count').textContent).toBe('—')
})
test('loading, retry, retained data and source-stale state are explicit', () => {
  show({ data: null, status: 'loading', refreshing: true })
  expect(screen.getByText('Getting the matchday picture…')).toBeTruthy()
  cleanup()
  show({ error: 'Feed failed validation.', stale: true })
  expect(screen.getByRole('alert').textContent).toContain('Showing the last validated snapshot')
  expect(screen.getByText(/Source data is over two minutes/)).toBeTruthy()
  expect(screen.getByTestId('streak-count').textContent).toBe('3')
})

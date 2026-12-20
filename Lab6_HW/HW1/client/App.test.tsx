import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, expect, test } from 'vitest'
import { App } from './App.js'

afterEach(cleanup)
test('renders an honest setup screen with a main landmark and heading', () => {
  render(<App />)
  expect(screen.getByRole('main')).toBeTruthy()
  expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('#JusticeForHimassTanVuu')
  expect(screen.getByText(/implementation is pending/)).toBeTruthy()
})

import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, expect, test } from 'vitest'
import { StrictMode } from 'react'

afterEach(cleanup)
test('React 19 strict rendering is available in the owning package', () => {
  render(<StrictMode><main><h1>Man Dan FC</h1></main></StrictMode>)
  expect(screen.getByRole('heading', { name: 'Man Dan FC' }).tagName).toBe('H1')
})

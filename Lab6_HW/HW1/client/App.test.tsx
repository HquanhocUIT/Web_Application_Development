import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, expect, test } from 'vitest'
import { App } from './App.js'
import { AuthProvider } from './auth/AuthProvider.js'

afterEach(cleanup)
test('renders the signed-out media workspace with a main landmark and heading', async () => {
  render(<AuthProvider loadAdapter={async () => null}><App /></AuthProvider>)
  expect(screen.getByRole('main')).toBeTruthy()
  expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('#JusticeForHimassTanVuu')
  expect(screen.getByText(/Sign in before uploading media/)).toBeTruthy()
  await screen.findByText('Sign-in is not configured for this environment.')
})

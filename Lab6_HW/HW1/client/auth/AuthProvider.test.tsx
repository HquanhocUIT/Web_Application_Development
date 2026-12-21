import { StrictMode } from 'react'
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, expect, test, vi } from 'vitest'
import { AuthProvider, useAuth, type AuthContextValue } from './AuthProvider.js'
import { AuthPanel } from './AuthPanel.js'
import type { AuthAdapter, AuthUser } from './adapter.js'

afterEach(cleanup)
function fixture() {
  const listeners = new Set<(user: AuthUser | null) => void>()
  const signIn = vi.fn(async () => {})
  const signOut = vi.fn(async () => { for (const next of listeners) next(null) })
  const unsubscribe = vi.fn()
  const adapter: AuthAdapter = {
    subscribe(next) { listeners.add(next); next(null); return () => { listeners.delete(next); unsubscribe() } }, signIn, signOut,
  }
  const load = async () => adapter
  let current: AuthContextValue | undefined
  function Observer() { current = useAuth(); return <AuthPanel /> }
  const rendered = render(<StrictMode><AuthProvider loadAdapter={load}><Observer /></AuthProvider></StrictMode>)
  return { ...rendered, signIn, signOut, unsubscribe, listeners,
    value() { if (!current) throw new Error('Provider not rendered'); return current },
    emit(user: AuthUser | null) { act(() => { for (const next of listeners) next(user) }) },
  }
}

test('strict-mode auth disposes its listener and validates credentials before calling the SDK', async () => {
  const f = fixture()
  await screen.findByRole('button', { name: 'Sign in' })
  expect(f.listeners.size).toBe(1)
  fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'invalid' } })
  fireEvent.click(screen.getByRole('button', { name: 'Sign in' }))
  expect(screen.getByRole('alert').textContent).toContain('Check')
  expect(screen.getByLabelText('Email').getAttribute('aria-invalid')).toBe('true')
  expect(f.signIn).not.toHaveBeenCalled()
  fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'user@example.test' } })
  fireEvent.change(screen.getByLabelText('Password'), { target: { value: 'test-only-password' } })
  fireEvent.click(screen.getByRole('button', { name: 'Sign in' }))
  await waitFor(() => expect(f.signIn).toHaveBeenCalledWith('user@example.test', 'test-only-password'))
  await waitFor(() => expect((screen.getByLabelText('Password') as HTMLInputElement).value).toBe(''))
  f.unmount()
  expect(f.listeners.size).toBe(0)
  expect(f.unsubscribe).toHaveBeenCalledTimes(1)
})

test('gets refreshed SDK tokens without caching and rejects late tokens after account changes or logout', async () => {
  const f = fixture()
  await screen.findByRole('button', { name: 'Sign in' })
  const token = vi.fn(async (force?: boolean) => force ? 'refreshed-test-token' : 'current-test-token')
  f.emit({ uid: 'user-1', displayName: 'Member', getIdToken: token })
  await expect(f.value().getToken(false, 'user-1')).resolves.toBe('current-test-token')
  await expect(f.value().getToken(true, 'user-1')).resolves.toBe('refreshed-test-token')
  expect(token.mock.calls.map(([force]) => force)).toEqual([false, true])
  let finish: (value: string) => void = () => {}
  f.emit({ uid: 'user-1', displayName: 'Member', getIdToken: () => new Promise((resolve) => { finish = resolve }) })
  const pending = f.value().getToken(false, 'user-1')
  const rejected = expect(pending).rejects.toThrow(/session changed/i)
  f.emit({ uid: 'user-2', displayName: null, getIdToken: token })
  finish('late-test-token')
  await rejected
  await expect(f.value().getToken(false, 'user-1')).rejects.toThrow(/session changed/i)
  await act(async () => { await f.value().signOut() })
  expect(f.value().user).toBeNull()
  await expect(f.value().getToken()).rejects.toThrow(/session changed/i)
})

test('late asynchronous adapter acquisition after unmount never creates a listener', async () => {
  let finish: (adapter: AuthAdapter) => void = () => {}
  const subscribe = vi.fn(() => () => {})
  const pending = new Promise<AuthAdapter>((resolve) => { finish = resolve })
  const view = render(<AuthProvider loadAdapter={() => pending}><AuthPanel /></AuthProvider>)
  view.unmount()
  await act(async () => { finish({ subscribe, signIn: async () => {}, signOut: async () => {} }); await pending })
  expect(subscribe).not.toHaveBeenCalled()
})

import { act, createElement, StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { expect, test, vi } from 'vitest'
import { AuthProvider } from '../../../Ex0/src/auth/AuthContext'
import AuthForm from '../../../Ex0/src/components/AuthForm'

const observer = vi.hoisted(() => ({ subscribe: vi.fn(), unsubscribe: vi.fn(), register: vi.fn(), updateProfile: vi.fn() }))

vi.mock('../../../Ex0/src/firebase', () => ({ auth: {} }))
vi.mock('firebase/auth', () => ({
  onAuthStateChanged: observer.subscribe,
  createUserWithEmailAndPassword: observer.register,
  signInWithEmailAndPassword: vi.fn(),
  signOut: vi.fn(),
  updateProfile: observer.updateProfile,
}))

test('typing updates the form without resubscribing the mounted Firebase auth listener', async () => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  observer.subscribe.mockImplementation((_auth, notify) => {
    notify(null)
    return observer.unsubscribe
  })
  observer.register.mockResolvedValue({ user: { getIdToken: vi.fn().mockResolvedValue('test-token') } })
  // jsdom provides the dialog element but not its native modal methods.
  const showModal = vi.fn(function () { this.open = true })
  const prototype = HTMLDialogElement.prototype
  const previous = Object.getOwnPropertyDescriptor(prototype, 'showModal')
  const previousClose = Object.getOwnPropertyDescriptor(prototype, 'close')
  Object.defineProperty(prototype, 'showModal', { configurable: true, value: showModal })
  Object.defineProperty(prototype, 'close', { configurable: true, value() { this.open = false } })
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  let unmounted = false

  try {
    await act(async () => root.render(createElement(StrictMode, null, createElement(AuthProvider, null, createElement(AuthForm)))))
    const subscriptions = observer.subscribe.mock.calls.length
    const cleanups = observer.unsubscribe.mock.calls.length
    expect(subscriptions - cleanups).toBe(1)
    await act(async () => container.querySelector('.auth-secondary').click())
    expect(showModal).toHaveBeenCalled()

    const setValue = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set
    for (const [selector, text] of [['[autocomplete="name"]', 'Ada'], ['[type="email"]', 'ada@example.test'], ['[type="password"]', 'sample-password']]) {
      const input = container.querySelector(selector)
      for (let end = 1; end <= text.length; end += 1) {
        await act(async () => {
          setValue.call(input, text.slice(0, end))
          input.dispatchEvent(new Event('input', { bubbles: true }))
        })
      }
      expect(input.value).toBe(text)
    }
    expect(observer.subscribe).toHaveBeenCalledTimes(subscriptions)
    expect(observer.unsubscribe).toHaveBeenCalledTimes(cleanups)
    await act(async () => container.querySelector('.auth-form').dispatchEvent(new Event('submit', { bubbles: true, cancelable: true })))
    expect(observer.register).toHaveBeenCalledWith(expect.any(Object), 'ada@example.test', 'sample-password')
    expect(observer.updateProfile).toHaveBeenCalledWith(expect.any(Object), { displayName: 'Ada' })
    expect(observer.subscribe).toHaveBeenCalledTimes(subscriptions)
    await act(async () => root.unmount())
    unmounted = true
    expect(observer.unsubscribe).toHaveBeenCalledTimes(subscriptions)
  } finally {
    if (!unmounted) await act(async () => root.unmount())
    container.remove()
    if (previous) Object.defineProperty(prototype, 'showModal', previous)
    else delete prototype.showModal
    if (previousClose) Object.defineProperty(prototype, 'close', previousClose)
    else delete prototype.close
    delete globalThis.IS_REACT_ACT_ENVIRONMENT
  }
})

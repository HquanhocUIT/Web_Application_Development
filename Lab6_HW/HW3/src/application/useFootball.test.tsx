import { act, cleanup, renderHook, waitFor } from '@testing-library/react'
import { StrictMode, type ReactNode } from 'react'
import { afterEach, expect, test, vi } from 'vitest'
import { useFootball } from './useFootball'
import { snapshot } from '../domain/test-helpers'
import type { FootballProvider } from './ports'

afterEach(cleanup)
test('StrictMode aborts first owner and unmount cleans up visibility/network listeners', async () => {
  vi.spyOn(document, 'hidden', 'get').mockReturnValue(false)
  vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(true)
  const load = vi.fn<FootballProvider['load']>().mockResolvedValue(snapshot())
  const provider = { load }
  const view = renderHook(() => useFootball(provider, 30_000), { wrapper: ({ children }: { children: ReactNode }) => <StrictMode>{children}</StrictMode> })
  view.unmount()
  expect(load.mock.calls[0]?.[0].aborted).toBe(true)
  const count = load.mock.calls.length
  act(() => { document.dispatchEvent(new Event('visibilitychange')); window.dispatchEvent(new Event('online')) })
  expect(load).toHaveBeenCalledTimes(count)
})
test('offline and visibility changes pause, resume and retain results', async () => {
  const hidden = vi.spyOn(document, 'hidden', 'get').mockReturnValue(false)
  const online = vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(true)
  const load = vi.fn<FootballProvider['load']>().mockResolvedValue(snapshot())
  const provider = { load }
  const view = renderHook(() => useFootball(provider, 30_000))
  await waitFor(() => expect(view.result.current.status).toBe('ready'))
  online.mockReturnValue(false)
  act(() => window.dispatchEvent(new Event('offline')))
  expect(view.result.current.paused).toBe(true)
  expect(view.result.current.data).not.toBeNull()
  online.mockReturnValue(true)
  act(() => window.dispatchEvent(new Event('online')))
  await waitFor(() => expect(load).toHaveBeenCalledTimes(2))
  hidden.mockReturnValue(true)
  act(() => document.dispatchEvent(new Event('visibilitychange')))
  expect(view.result.current.paused).toBe(true)
  view.unmount()
})

import { expect, test, vi } from 'vitest'
import { createUploadApi } from './api.js'
import { signAndUpload, storageOrigins, uploadDirect, type UploadRequest } from './direct.js'
import type { SignedMedia } from '../../shared/contracts.js'

const file = () => new File(['image-bytes'], 'evidence.png', { type: 'image/png' })
const policy = (expiresAt = '2090-01-01T00:00:00.000Z'): SignedMedia => ({
  uploadId: '12345678-1234-4234-8234-123456789012', method: 'POST', url: 'https://storage.example.test/upload',
  fields: { key: 'uploads/member/object', 'Content-Type': 'image/png', Policy: 'test-only-policy' }, expiresIn: 120, expiresAt,
})
class Request extends EventTarget implements UploadRequest {
  upload = new EventTarget()
  status = 204
  responseURL = 'https://storage.example.test/upload'
  withCredentials = true
  timeout = 0
  method = ''
  url = ''
  body: FormData | null = null
  aborted = false
  open(method: string, url: string) { this.method = method; this.url = url }
  send(body: FormData) { this.body = body }
  abort() { this.aborted = true; this.dispatchEvent(new Event('abort')) }
}
function setup() {
  const xhr = new Request()
  const abort = new AbortController()
  const onProgress = vi.fn()
  const options = { signal: abort.signal, onProgress, origins: ['https://storage.example.test'], createRequest: () => xhr }
  return { xhr, abort, options, onProgress }
}

test('native FormData sends fields and file without credentials and reports only real/unknown byte totals', async () => {
  const f = setup()
  const pending = uploadDirect(file(), policy(), f.options)
  expect(f.xhr.body).toBeInstanceOf(FormData)
  expect(f.xhr.body?.get('file')).toBeInstanceOf(File)
  expect(f.xhr.body?.get('key')).toBe('uploads/member/object')
  expect(f.xhr.method).toBe('POST')
  expect(f.xhr.withCredentials).toBe(false)
  expect(f.onProgress).not.toHaveBeenCalled()
  f.xhr.upload.dispatchEvent(new ProgressEvent('progress', { loaded: 25, total: 100, lengthComputable: true }))
  f.xhr.upload.dispatchEvent(new ProgressEvent('progress', { loaded: 30, lengthComputable: false }))
  expect(f.onProgress.mock.calls.map(([value]) => value)).toEqual([{ loaded: 25, total: 100, percent: 25 }, { loaded: 30, total: null, percent: null }])
  f.xhr.dispatchEvent(new Event('load'))
  await pending
  f.xhr.upload.dispatchEvent(new ProgressEvent('progress', { loaded: 100, total: 100, lengthComputable: true }))
  f.abort.abort()
  expect(f.onProgress).toHaveBeenCalledTimes(2)
  expect(f.xhr.aborted).toBe(false)
})

test('invalid files, destinations, expired policies and pre-aborted signals send no storage request', async () => {
  const f = setup()
  const factory = vi.fn(() => f.xhr)
  const options = { ...f.options, createRequest: factory }
  await expect(uploadDirect(new File([], 'empty.png', { type: 'image/png' }), policy(), options)).rejects.toThrow()
  await expect(uploadDirect(new File(['bad'], 'script.svg', { type: 'image/svg+xml' }), policy(), options)).rejects.toThrow()
  await expect(uploadDirect(file(), { ...policy(), url: 'https://untrusted.example.test/' }, options)).rejects.toMatchObject({ code: 'UNSAFE_DESTINATION' })
  await expect(uploadDirect(file(), policy('2000-01-01T00:00:00.000Z'), options)).rejects.toMatchObject({ code: 'POLICY_EXPIRED' })
  await expect(uploadDirect(file(), { ...policy(), fields: { ...policy().fields, file: 'bad' } }, options)).rejects.toMatchObject({ code: 'INVALID_RESPONSE' })
  f.abort.abort()
  await expect(uploadDirect(file(), policy(), options)).rejects.toMatchObject({ name: 'AbortError' })
  expect(factory).not.toHaveBeenCalled()
  expect(storageOrigins('https://storage.example.test/')).toEqual(['https://storage.example.test'])
  expect(() => storageOrigins('http://storage.example.test')).toThrow()
})

test.each(['error', 'timeout', 'abort', 'forbidden'] as const)('terminal %s cleans progress and abort listeners', async (mode) => {
  const f = setup()
  const pending = uploadDirect(file(), policy(), f.options)
  const rejection = expect(pending).rejects.toThrow()
  if (mode === 'forbidden') { f.xhr.status = 403; f.xhr.dispatchEvent(new Event('load')) }
  else if (mode === 'abort') f.abort.abort()
  else f.xhr.dispatchEvent(new Event(mode))
  await rejection
  f.xhr.upload.dispatchEvent(new ProgressEvent('progress', { loaded: 1 }))
  expect(f.onProgress).not.toHaveBeenCalled()
})

test('an expired policy is renewed once before sending multipart data', async () => {
  const f = setup()
  f.xhr.send = (body) => { f.xhr.body = body; f.xhr.dispatchEvent(new Event('load')) }
  const sign = vi.fn().mockResolvedValueOnce(policy('2000-01-01T00:00:00.000Z')).mockResolvedValueOnce(policy())
  const api = { sign, save: vi.fn() }
  await expect(signAndUpload(api, file(), f.options)).resolves.toBe(policy().uploadId)
  expect(sign).toHaveBeenCalledTimes(2)
  expect(f.xhr.body?.get('file')).toBeInstanceOf(File)
})

test('API obtains current/forced tokens only for fixed API paths and validates before any request', async () => {
  const fetcher = vi.fn<typeof fetch>().mockResolvedValueOnce(new Response('{}', { status: 401 }))
    .mockResolvedValueOnce(new Response(JSON.stringify(policy()), { status: 201 }))
  const getToken = vi.fn(async (refresh?: boolean) => refresh ? 'refreshed-test-token' : 'current-test-token')
  const api = createUploadApi({ uid: 'member', getToken, fetcher })
  await expect(api.sign(new File([], 'empty.png', { type: 'image/png' }), new AbortController().signal)).rejects.toThrow()
  expect(fetcher).not.toHaveBeenCalled()
  await expect(api.sign(file(), new AbortController().signal)).resolves.toEqual(policy())
  expect(getToken.mock.calls.map(([refresh]) => refresh)).toEqual([false, true])
  for (const [url, init] of fetcher.mock.calls) {
    expect(url).toBe('/api/v2/media/sign')
    expect(init?.credentials).toBe('omit')
    expect(init?.redirect).toBe('error')
    expect(new Headers(init?.headers).get('Authorization')).toMatch(/^Bearer (current|refreshed)-test-token$/)
  }
})

test('a second unauthorized response stops refresh and sanitizes server errors', async () => {
  const fetcher = vi.fn<typeof fetch>().mockImplementation(async () => new Response(JSON.stringify({ error: { code: 'UNAUTHORIZED', message: 'test-private-detail' } }), { status: 401 }))
  const api = createUploadApi({ uid: 'member', getToken: async () => 'test-token', fetcher })
  await expect(api.sign(file(), new AbortController().signal)).rejects.toMatchObject({ status: 401, message: 'Your session expired. Sign in again and retry.' })
  expect(fetcher).toHaveBeenCalledTimes(2)
})

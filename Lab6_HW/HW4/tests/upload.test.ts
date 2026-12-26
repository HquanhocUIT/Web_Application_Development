import { it, expect, vi } from 'vitest'
import request from 'supertest'
import { createApp } from '../server/app.js'
import { createVerifyFirebaseToken } from '../server/middleware/verifyFirebaseToken.js'
import { uploadEvidence, assertFresh, type UploadRequest, type UploadOptions } from '../src/upload/direct.js'
import type { Signing } from '../shared/signing.js'
const now = 1800000000000
const policy: Signing = { timestamp: now / 1000, folder: 'evidence-feed', signature: 'a'.repeat(40), ttl: 3600, apiKey: '123', cloudName: 'synthetic' }
const media = 'https://res.cloudinary.com/synthetic/image/upload/v1/evidence-feed/test.png'
class Xhr extends EventTarget implements UploadRequest {
  upload = new EventTarget(); status = 200; responseText = JSON.stringify({ secure_url: media }); responseURL = ''
  withCredentials = true; timeout = 0; form?: FormData; url = ''
  open(_method: string, url: string) { this.url = url }
  send(form: FormData) { this.form = form }
  abort() { this.dispatchEvent(new Event('abort')) }
}
const file = new File(['synthetic bytes'], 'fictional.png', { type: 'image/png' })
function setup(overrides: Partial<UploadOptions> = {}) {
  const xhr = new Xhr(), controller = new AbortController(), progress = vi.fn()
  const fetcher = vi.fn<typeof fetch>(async () => new Response(JSON.stringify(policy)))
  const options: UploadOptions = { getToken: async () => 'synthetic-token', signal: controller.signal, onProgress: progress, fetch: fetcher, createRequest: () => xhr, now: () => now, ...overrides }
  return { xhr, controller, progress, fetcher, options }
}
async function sent(xhr: Xhr) { await vi.waitFor(() => expect(xhr.form).toBeDefined()) }
it('enforces the actual local one-hour boundary and future clock check', () => {
  expect(() => assertFresh(policy, now + 3_599_999)).not.toThrow()
  expect(() => assertFresh(policy, now + 3_600_000)).toThrow(/expired/)
  expect(() => assertFresh(policy, now - 30_001)).toThrow(/clock/)
})
it('integrates real HTTP route with SDK signature, FormData and event-driven progress wiring', async () => {
  const app = createApp({ cloudName: 'synthetic', apiKey: '123', apiSecret: 'synthetic-only' }, createVerifyFirebaseToken(async () => ({ uid: 'user' })), () => now)
  const fetcher = vi.fn<typeof fetch>(async (_url, init) => {
    const headers = new Headers(init?.headers)
    const res = await request(app).post('/sign-cloudinary').set('Authorization', headers.get('Authorization') ?? '').send({})
    return new Response(JSON.stringify(res.body), { status: res.status })
  })
  const { xhr, options, progress } = setup({ fetch: fetcher })
  const promise = uploadEvidence(file, options); await sent(xhr)
  expect(xhr.url).toBe('https://api.cloudinary.com/v1_1/synthetic/image/upload')
  expect([...xhr.form!.keys()]).toEqual(['timestamp', 'folder', 'signature', 'api_key', 'file'])
  expect(xhr.form?.get('folder')).toBe('evidence-feed'); expect(xhr.withCredentials).toBe(false)
  xhr.upload.dispatchEvent(Object.assign(new Event('progress'), { loaded: 5, total: 10, lengthComputable: true }))
  expect(progress).toHaveBeenLastCalledWith({ loaded: 5, total: 10, percent: 50 })
  xhr.upload.dispatchEvent(Object.assign(new Event('progress'), { loaded: 6, total: 0, lengthComputable: false }))
  expect(progress).toHaveBeenLastCalledWith({ loaded: 6, total: null, percent: null })
  xhr.dispatchEvent(new Event('load')); expect(await promise).toBe(media)
  xhr.upload.dispatchEvent(Object.assign(new Event('progress'), { loaded: 10, total: 10, lengthComputable: true }))
  expect(progress).toHaveBeenCalledTimes(2)
})
it.each(['error', 'timeout', 'abort'])('cleans up on %s and retry re-signs', async (event) => {
  const { xhr, options, fetcher } = setup()
  const send = vi.spyOn(xhr, 'send')
  const promise = uploadEvidence(file, options); const failure = expect(promise).rejects.toThrow(); await sent(xhr)
  xhr.dispatchEvent(new Event(event)); await failure
  const retry = uploadEvidence(file, options); await vi.waitFor(() => expect(fetcher).toHaveBeenCalledTimes(2))
  await vi.waitFor(() => expect(send).toHaveBeenCalledTimes(2)); xhr.dispatchEvent(new Event('load')); expect(await retry).toBe(media)
})
it('rejects expired policy before storage and401 before parsing success', async () => {
  const { options, xhr } = setup({ now: () => now + 3600_000 })
  await expect(uploadEvidence(file, options)).rejects.toThrow(/expired/); expect(xhr.form).toBeUndefined()
  await expect(uploadEvidence(file, { ...options, fetch: async () => new Response('{}', { status: 401 }) })).rejects.toThrow(/Sign in/)
})
it('validates files before auth and supports cancellation', async () => {
  const { options, xhr, controller, fetcher } = setup()
  await expect(uploadEvidence(new File(['x'], 'x.svg', { type: 'image/svg+xml' }), options)).rejects.toThrow()
  await expect(uploadEvidence(new File([], 'empty.png', { type: 'image/png' }), options)).rejects.toThrow()
  expect(fetcher).not.toHaveBeenCalled()
  const promise = uploadEvidence(file, options); const failure = expect(promise).rejects.toThrow(/cancelled/); await sent(xhr); controller.abort(); await failure
})
it.each([403, 500])('reports storage HTTP%s as failure', async (status) => {
  const { xhr, options } = setup(); xhr.status = status
  const promise = uploadEvidence(file, options); const failure = expect(promise).rejects.toThrow(/rejected/); await sent(xhr); xhr.dispatchEvent(new Event('load')); await failure
})
it.each(['not-json', JSON.stringify({ secure_url: 'https://untrusted.invalid/media' })])('rejects invalid storage response %s', async (body) => {
  const { xhr, options } = setup(); xhr.responseText = body
  const promise = uploadEvidence(file, options); const failure = expect(promise).rejects.toThrow(/Invalid storage/); await sent(xhr); xhr.dispatchEvent(new Event('load')); await failure
})
it('refuses redirected storage responses and an oversized file', async () => {
  const { xhr, options } = setup(); xhr.responseURL = 'https://untrusted.invalid/'
  const promise = uploadEvidence(file, options); const failure = expect(promise).rejects.toThrow(/Invalid storage/); await sent(xhr); xhr.dispatchEvent(new Event('load')); await failure
  await expect(uploadEvidence(new File([new Uint8Array(10 * 1024 * 1024 + 1)], 'large.png', { type: 'image/png' }), options)).rejects.toThrow()
})

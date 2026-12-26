import * as z from 'zod/mini'
import { signingSchema, type Signing } from '../../shared/signing.js'

export interface UploadProgress { loaded: number; total: number | null; percent: number | null }
export interface UploadRequest extends EventTarget {
  readonly upload: EventTarget
  readonly status: number
  readonly responseText: string
  readonly responseURL: string
  withCredentials: boolean
  timeout: number
  open(method: string, url: string, async: boolean): void
  send(form: FormData): void
  abort(): void
}
export interface UploadOptions {
  getToken(): Promise<string>
  signal: AbortSignal
  onProgress(progress: UploadProgress): void
  fetch?: typeof fetch
  createRequest?: () => UploadRequest
  now?: () => number
}
export const fileSchema = z.instanceof(File).check(z.refine((f) => f.size > 0 && f.size <= 10 * 1024 * 1024, 'Choose a file up to10MiB.'),
  z.refine((f) => ['image/jpeg', 'image/png', 'image/webp'].includes(f.type), 'Choose JPEG,PNG or WebP.'))
export function assertFresh(policy: Signing, now: number) {
  if (now >= (policy.timestamp + policy.ttl) * 1000 || policy.timestamp * 1000 > now + 30_000) throw new Error('Upload permission expired or clock invalid. Retry for fresh permission.')
}

// Adapted from HW1 client/upload/direct.ts: actual byte events, native boundaries, cleanup.
export async function uploadEvidence(file: File, options: UploadOptions): Promise<string> {
  fileSchema.parse(file)
  options.signal.throwIfAborted()
  const token = z.string().check(z.minLength(1), z.maxLength(8192), z.regex(/^[^\s,]+$/)).parse(await options.getToken())
  options.signal.throwIfAborted()
  const response = await (options.fetch ?? fetch)('/sign-cloudinary', {
    method: 'POST', credentials: 'same-origin', redirect: 'error', cache: 'no-store',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' }, body: '{}', signal: options.signal,
  })
  if (!response.ok) throw new Error(response.status === 401 ? 'Sign in again to upload.' : 'Signing unavailable. Retry.')
  const policy = signingSchema.parse(await response.json())
  assertFresh(policy, options.now?.() ?? Date.now())
  options.signal.throwIfAborted()
  const url = `https://api.cloudinary.com/v1_1/${policy.cloudName}/image/upload`
  const form = new FormData()
  form.append('timestamp', String(policy.timestamp)); form.append('folder', policy.folder)
  form.append('signature', policy.signature); form.append('api_key', policy.apiKey)
  form.append('file', file, file.name)
  return new Promise<string>((resolve, reject) => {
    const xhr = options.createRequest?.() ?? new XMLHttpRequest()
    let settled = false
    function finish(error?: Error, result?: string) {
      if (settled) return
      settled = true
      xhr.upload.removeEventListener('progress', progress)
      for (const [event, listener] of handlers) xhr.removeEventListener(event, listener)
      options.signal.removeEventListener('abort', cancel)
      if (error) reject(error); else resolve(result ?? '')
    }
    function cancel() { xhr.abort(); finish(new Error('Upload cancelled.')) }
    function progress(event: Event) {
      const data = z.object({ loaded: z.number().check(z.nonnegative()), total: z.number().check(z.nonnegative()), lengthComputable: z.boolean() }).safeParse(event)
      if (!data.success || settled) return
      const total = data.data.lengthComputable && data.data.total > 0 ? data.data.total : null
      options.onProgress({ loaded: data.data.loaded, total, percent: total === null ? null : Math.min(100, Math.floor(data.data.loaded / total * 100)) })
    }
    const handlers: [string, EventListener][] = [
      ['load', () => {
        if (xhr.status < 200 || xhr.status >= 300) { finish(new Error('Storage rejected upload. Retry for fresh permission.')); return }
        try {
          if (xhr.responseURL && xhr.responseURL !== url) throw new Error('Unexpected storage redirect.')
          const result = z.object({ secure_url: z.url() }).parse(JSON.parse(xhr.responseText)).secure_url
          const media = new URL(result)
          if (media.origin !== 'https://res.cloudinary.com' || !media.pathname.startsWith(`/${policy.cloudName}/image/upload/`) || media.username || media.password || media.search || media.hash) throw new Error('Unexpected media URL.')
          finish(undefined, result)
        } catch { finish(new Error('Invalid storage response.')) }
      }],
      ['error', () => finish(new Error('Upload network failure. Retry.'))],
      ['timeout', () => finish(new Error('Upload timed out. Retry.'))],
      ['abort', () => finish(new Error('Upload cancelled.'))],
    ]
    xhr.upload.addEventListener('progress', progress)
    for (const [event, listener] of handlers) xhr.addEventListener(event, listener)
    options.signal.addEventListener('abort', cancel, { once: true })
    try {
      if (options.signal.aborted) { cancel(); return }
      assertFresh(policy, options.now?.() ?? Date.now())
      xhr.open('POST', url, true); xhr.withCredentials = false; xhr.timeout = 120_000
      // No Authorization or Content-Type headers: browser owns multipart boundaries.
      xhr.send(form)
    } catch { finish(new Error('Upload could not start. Retry for fresh permission.')) }
  })
}

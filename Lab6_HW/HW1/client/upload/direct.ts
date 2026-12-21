import { mediaFileSchema, signedMediaSchema, type SignedMedia } from '../../shared/contracts.js'
import type { UploadApi } from './api.js'
import { abortError, UploadFailure } from './errors.js'

export interface UploadProgress { loaded: number; total: number | null; percent: number | null }
export interface UploadRequest extends EventTarget {
  readonly upload: EventTarget
  readonly status: number
  readonly responseURL: string
  withCredentials: boolean
  timeout: number
  open(method: string, url: string, async: boolean): void
  send(body: FormData): void
  abort(): void
}
export interface DirectOptions {
  signal: AbortSignal
  origins: readonly string[]
  onProgress(progress: UploadProgress): void
  onStart?(): void
  createRequest?: () => UploadRequest
  now?: () => number
}

export function storageOrigins(value: string): string[] {
  return value.split(',').map((entry) => entry.trim()).filter(Boolean).map((entry) => {
    const url = new URL(entry)
    if (url.protocol !== 'https:' || url.username || url.password || url.search || url.hash || url.pathname !== '/') throw new Error('Storage destinations must be HTTPS origins.')
    return url.origin
  })
}

// Native FormData adaptation of Lab6_Ex/Ex1/frontend/upload.js, now with actual XHR byte events.
export async function uploadDirect(file: File, instructions: SignedMedia, options: DirectOptions): Promise<void> {
  mediaFileSchema.parse(file)
  const policy = signedMediaSchema.parse(instructions)
  options.signal.throwIfAborted()
  const origin = new URL(policy.url).origin
  if (!options.origins.includes(origin)) throw new UploadFailure('UNSAFE_DESTINATION', 'The storage destination is not approved for this environment.')
  if (Date.parse(policy.expiresAt) <= (options.now?.() ?? Date.now()) + 5000) throw new UploadFailure('POLICY_EXPIRED', 'Upload permission expired. Request a fresh upload and retry.')
  if (policy.fields['Content-Type'] !== file.type || !policy.fields.key || 'file' in policy.fields || 'success_action_redirect' in policy.fields) {
    throw new UploadFailure('INVALID_RESPONSE', 'The upload instructions do not match this file.')
  }
  const form = new FormData()
  for (const [name, value] of Object.entries(policy.fields)) form.append(name, value)
  form.append('file', file, file.name)
  await new Promise<void>((resolve, reject) => {
    const xhr = options.createRequest?.() ?? new XMLHttpRequest()
    let settled = false
    function cleanup() {
      xhr.upload.removeEventListener('progress', progress)
      for (const [event, listener] of handlers) xhr.removeEventListener(event, listener)
      options.signal.removeEventListener('abort', cancel)
    }
    function finish(error?: Error) {
      if (settled) return
      settled = true
      cleanup()
      if (error) reject(error)
      else resolve()
    }
    function progress(event: Event) {
      if (!(event instanceof ProgressEvent) || settled) return
      const total = event.lengthComputable && event.total > 0 ? event.total : null
      options.onProgress({ loaded: event.loaded, total, percent: total === null ? null : Math.min(100, Math.floor(event.loaded / total * 100)) })
    }
    function cancel() { xhr.abort(); finish(abortError()) }
    const handlers: Array<[string, EventListener]> = [
      ['load', () => {
        if (xhr.status < 200 || xhr.status >= 300) {
          finish(new UploadFailure('STORAGE_REJECTED', 'Storage rejected the upload or its permission expired. Retry for fresh permission.', xhr.status))
        } else if (xhr.responseURL && new URL(xhr.responseURL).origin !== origin) {
          finish(new UploadFailure('UNSAFE_DESTINATION', 'Storage redirected to an unapproved destination.'))
        } else finish()
      }],
      ['error', () => finish(new UploadFailure('NETWORK', 'The media upload was interrupted. Retry to request fresh upload permission.'))],
      ['timeout', () => finish(new UploadFailure('TIMEOUT', 'The media upload timed out. Retry when your connection is ready.'))],
      ['abort', () => finish(abortError())],
    ]
    xhr.upload.addEventListener('progress', progress)
    for (const [event, listener] of handlers) xhr.addEventListener(event, listener)
    options.signal.addEventListener('abort', cancel, { once: true })
    try {
      if (options.signal.aborted) { cancel(); return }
      xhr.open('POST', policy.url, true)
      xhr.withCredentials = false
      xhr.timeout = 120_000
      // Do not set headers: the browser supplies multipart boundaries. No API token reaches storage.
      options.onStart?.()
      xhr.send(form)
    } catch { finish(new UploadFailure('NETWORK', 'The media upload could not start. Retry after checking the connection.')) }
  })
}

export async function signAndUpload(api: UploadApi, file: File, options: DirectOptions): Promise<string> {
  for (let attempt = 0; attempt < 2; attempt++) {
    const policy = await api.sign(file, options.signal)
    try { await uploadDirect(file, policy, options); return policy.uploadId }
    catch (error) { if (!(error instanceof UploadFailure) || error.code !== 'POLICY_EXPIRED' || attempt === 1) throw error }
  }
  throw new UploadFailure('POLICY_EXPIRED', 'Fresh upload permission is unavailable. Check your clock and retry.')
}

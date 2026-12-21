import * as z from 'zod/mini'
import { createdPostResponseSchema, createPostSchema, mediaFileSchema, signedMediaSchema, signMediaSchema, type CreatePostInput, type CreatedPostResponse, type SignedMedia } from '../../shared/contracts.js'
import { UploadFailure, abortError } from './errors.js'

export interface UploadApi {
  sign(file: File, signal: AbortSignal): Promise<SignedMedia>
  save(input: CreatePostInput, signal: AbortSignal): Promise<CreatedPostResponse>
}
export type GetToken = (forceRefresh?: boolean, expectedUid?: string) => Promise<string>
const errorCodeSchema = z.object({ error: z.object({ code: z.string().check(z.maxLength(80)) }) })

export function apiOrigin(value: string): string {
  if (!value) return ''
  const url = new URL(value)
  const local = ['127.0.0.1', 'localhost', '[::1]'].includes(url.hostname)
  if (url.username || url.password || url.search || url.hash || url.pathname !== '/' || (url.protocol !== 'https:' && !(url.protocol === 'http:' && local))) {
    throw new Error('Use an HTTPS API origin or a local HTTP origin.')
  }
  return url.origin
}

export function createUploadApi({ uid, getToken, baseUrl = '', fetcher = fetch }: { uid: string; getToken: GetToken; baseUrl?: string; fetcher?: typeof fetch }): UploadApi {
  const base = apiOrigin(baseUrl)
  async function request(path: '/media/sign' | '/posts', body: unknown, signal: AbortSignal): Promise<unknown> {
    for (const forceRefresh of [false, true]) {
      signal.throwIfAborted()
      const token = await getToken(forceRefresh, uid)
      signal.throwIfAborted()
      let response: Response
      try {
        response = await fetcher(`${base}/api/v2${path}`, {
          method: 'POST', headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
          credentials: 'omit', redirect: 'error', cache: 'no-store', body: JSON.stringify(body), signal,
        })
      } catch {
        if (signal.aborted) throw abortError()
        throw new UploadFailure('NETWORK', 'The connection was interrupted. Retry to check the result safely.')
      }
      if (response.status === 401 && !forceRefresh) { await response.body?.cancel(); continue }
      const data: unknown = await response.json().catch(() => null)
      signal.throwIfAborted()
      if (!response.ok) {
        const code = errorCodeSchema.safeParse(data)
        const message = response.status === 401 ? 'Your session expired. Sign in again and retry.'
          : response.status === 429 ? 'Too many requests. Wait a minute before retrying.'
          : response.status === 403 ? 'This upload is not permitted for your account.'
          : code.success && code.data.error.code === 'UPLOAD_EXPIRED' ? 'This upload is too old. Discard this draft and upload it again.'
          : response.status === 409 ? 'The saved result could not be confirmed. Retry this draft or check the feed before discarding it.'
          : 'The server could not complete this request. Retry to check the result safely.'
        throw new UploadFailure('API', message, response.status)
      }
      return data
    }
    throw new UploadFailure('API', 'Sign in again before retrying.', 401)
  }
  return {
    async sign(file, signal) {
      mediaFileSchema.parse(file)
      const data = await request('/media/sign', signMediaSchema.parse({ contentType: file.type, size: file.size }), signal)
      const parsed = signedMediaSchema.safeParse(data)
      if (!parsed.success) throw new UploadFailure('INVALID_RESPONSE', 'The server returned invalid upload instructions.')
      return parsed.data
    },
    async save(input, signal) {
      const draft = createPostSchema.parse(input)
      const parsed = createdPostResponseSchema.safeParse(await request('/posts', draft, signal))
      if (!parsed.success || parsed.data.post.authorUid !== uid || parsed.data.post.clientMutationId !== draft.clientMutationId || parsed.data.post.caption !== draft.caption || parsed.data.post.altText !== draft.altText) {
        throw new UploadFailure('INVALID_RESPONSE', 'The saved result could not be confirmed. Retry this draft to check it.')
      }
      return parsed.data
    },
  }
}

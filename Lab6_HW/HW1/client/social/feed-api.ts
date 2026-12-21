import { deltaQuerySchema, deltaResponseSchema, feedQuerySchema, feedResponseSchema, type DeltaResponse, type FeedResponse, type Post } from '../../shared/contracts.js'
import { apiOrigin } from '../upload/api.js'

export class InvalidCursorError extends Error {}
export interface FeedApi {
  list(cursor: string | null, signal: AbortSignal): Promise<FeedResponse>
  delta?(after: string, signal: AbortSignal): Promise<DeltaResponse>
}
export function createFeedApi(baseUrl = '', fetcher = fetch): FeedApi {
  const base = apiOrigin(baseUrl)
  return {
    async delta(after, signal) {
      const query = deltaQuerySchema.parse({ after, limit: '50' })
      const response = await fetcher(`${base}/api/v2/posts/delta?${new URLSearchParams({ after: String(query.after), limit: String(query.limit) })}`, { signal, credentials: 'omit', redirect: 'error', cache: 'no-store' })
      const data: unknown = await response.json().catch(() => null)
      if (!response.ok) {
        if ([400, 410].includes(response.status) && typeof data === 'object' && data !== null && 'error' in data) {
          const error: unknown = data.error
          if (typeof error === 'object' && error !== null && 'code' in error && error.code === 'INVALID_CURSOR') throw new InvalidCursorError('The feed cursor needs resetting.')
        }
        throw new Error('Changes could not be loaded.')
      }
      return deltaResponseSchema.parse(data)
    },
    async list(cursor, signal) {
      const query = feedQuerySchema.parse({ limit: '5', ...(cursor ? { cursor } : {}) })
      const params = new URLSearchParams({ limit: String(query.limit) })
      if (query.cursor) params.set('cursor', query.cursor)
      let response: Response
      try { response = await fetcher(`${base}/api/v2/posts?${params}`, { signal, credentials: 'omit', redirect: 'error', cache: 'no-store' }) }
      catch { if (signal.aborted) throw new DOMException('Read cancelled.', 'AbortError'); throw new Error('The community feed could not be reached. Try again.') }
      if (!response.ok) throw new Error('The community feed could not be loaded. Try again.')
      const parsed = feedResponseSchema.safeParse(await response.json().catch(() => null))
      if (!parsed.success) throw new Error('The community feed returned invalid data. Try again.')
      return parsed.data
    },
  }
}
export function mergeFeedPosts(...groups: readonly (readonly Post[])[]): Post[] {
  const byId = new Map<string, Post>()
  for (const group of groups) for (const post of group) {
    const prior = byId.get(post._id)
    if (!prior || post.revision >= prior.revision) byId.set(post._id, post)
  }
  return [...byId.values()].sort((left, right) => right.createdAt.localeCompare(left.createdAt) || right._id.localeCompare(left._id))
}

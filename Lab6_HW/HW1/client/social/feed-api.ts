import { feedQuerySchema, feedResponseSchema, type FeedResponse, type Post } from '../../shared/contracts.js'
import { apiOrigin } from '../upload/api.js'

export interface FeedApi { list(cursor: string | null, signal: AbortSignal): Promise<FeedResponse> }
export function createFeedApi(baseUrl = '', fetcher = fetch): FeedApi {
  const base = apiOrigin(baseUrl)
  return {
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

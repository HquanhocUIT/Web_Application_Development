import type { CreatePostInput, DeltaQuery, DeltaResponse, FeedQuery, FeedResponse, Post, ContentType } from '../../shared/contracts.js'

export interface StoredPostInput extends CreatePostInput {
  authorUid: string
  mediaUrl: string
  contentType: ContentType
  size: number
}
export interface ExistingPost { post: Post; uploadId: string }
export interface PersistedPost { post: Post; created: boolean }
export interface PostRepository {
  get(id: string): Promise<Post | null>
  findByMutation(authorUid: string, clientMutationId: string): Promise<ExistingPost | null>
  create(input: StoredPostInput): Promise<PersistedPost>
  list(query: FeedQuery): Promise<FeedResponse>
  delta(query: DeltaQuery): Promise<DeltaResponse>
}

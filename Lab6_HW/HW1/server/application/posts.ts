import { postEventSchema, type CreatePostInput, type DeltaQuery, type DeltaResponse, type FeedQuery, type FeedResponse, type Post, type ContentType, type PostEvent } from '../../shared/contracts.js'
import type { MediaStorage, UploadRepository } from './media.js'
import { AppError } from '../domain/errors.js'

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

export interface PostPublisher { publish(event: PostEvent): Promise<void> }
export interface CreatedPostResponse extends PersistedPost { realtime: 'published' | 'pending' }
export interface PostCreationService { create(uid: string, input: CreatePostInput): Promise<CreatedPostResponse> }

export function createPostCreationService(
  posts: PostRepository, uploads: UploadRepository, storage: MediaStorage,
  publisher?: PostPublisher, now = () => new Date(),
): PostCreationService {
  async function acknowledge(result: PersistedPost): Promise<CreatedPostResponse> {
    const { _id, revision, clientMutationId } = result.post
    const event = postEventSchema.parse({ type: 'post.created', post: { _id, revision, clientMutationId } })
    if (publisher) {
      try {
        await publisher.publish(event)
        return { ...result, realtime: 'published' }
      } catch {
        // Persistence is committed. Retrying republishes; delta reads recover event loss.
      }
    }
    return { ...result, realtime: 'pending' }
  }
  return {
    async create(uid, input) {
      const prior = await posts.findByMutation(uid, input.clientMutationId)
      if (prior) {
        if (prior.uploadId !== input.uploadId || prior.post.caption !== input.caption || prior.post.altText !== input.altText) {
          throw new AppError(409, 'POST_CONFLICT', 'This mutation ID is already used for another post.')
        }
        return acknowledge({ post: prior.post, created: false })
      }
      const upload = await uploads.get(input.uploadId)
      if (!upload || upload.ownerUid !== uid) throw new AppError(403, 'UPLOAD_FORBIDDEN', 'This upload is not available to this user.')
      if (upload.completionExpiresAt.getTime() <= now().getTime()) throw new AppError(409, 'UPLOAD_EXPIRED', 'This upload completion window has expired.')
      const object = await storage.inspect(upload.key)
      if (!object || object.contentType !== upload.contentType || object.size !== upload.size) {
        throw new AppError(409, 'MEDIA_NOT_READY', 'Uploaded media has not been verified with the expected type and size.')
      }
      const result = await posts.create({
        ...input, authorUid: uid, contentType: upload.contentType, size: upload.size,
        mediaUrl: storage.urlFor(upload.key, object.versionId),
      })
      return acknowledge(result)
    },
  }
}

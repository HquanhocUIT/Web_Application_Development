import { Types, type Connection, type FilterQuery } from 'mongoose'
import { z } from 'zod'
import {
  deltaResponseSchema, feedResponseSchema, postSchema, type DeltaQuery, type FeedQuery, type Post,
} from '../../shared/contracts.js'
import { decodeCursor, encodeCursor } from '../application/cursors.js'
import type { PostRepository, StoredPostInput } from '../application/posts.js'
import { AppError } from '../domain/errors.js'
import type { Models, PostRecord } from './models.js'

function toPost(record: PostRecord & { _id: Types.ObjectId }): Post {
  return postSchema.parse({
    _id: record._id.toHexString(), authorUid: record.authorUid, clientMutationId: record.clientMutationId,
    caption: record.caption, altText: record.altText, mediaUrl: record.mediaUrl, contentType: record.contentType,
    size: record.size, revision: record.revision,
    createdAt: record.createdAt.toISOString(), updatedAt: record.updatedAt.toISOString(),
  })
}

function identical(record: PostRecord, input: StoredPostInput): boolean {
  return record.uploadId === input.uploadId && record.caption === input.caption && record.altText === input.altText
    && record.mediaUrl === input.mediaUrl && record.contentType === input.contentType && record.size === input.size
}
function conflict(): AppError { return new AppError(409, 'POST_CONFLICT', 'This upload or mutation ID is already used for another post.') }
const databaseCode = z.object({ code: z.number() })

export async function preparePostModels(models: Models): Promise<void> {
  await Promise.all([models.Post.init(), models.Counter.init()])
  await models.Counter.updateOne({ _id: 'posts' }, { $setOnInsert: { value: 0 } }, { upsert: true })
}

export function createPostRepository(connection: Connection, models: Models): PostRepository {
  const { Post: PostModel, Counter } = models
  async function watermark() { return (await Counter.findById('posts').lean().exec())?.value ?? 0 }
  async function findByMutation(authorUid: string, clientMutationId: string) {
    const record = await PostModel.findOne({ authorUid, clientMutationId }).lean().exec()
    return record ? { post: toPost(record), uploadId: record.uploadId } : null
  }
  return {
    async get(id) {
      const record = await PostModel.findById(id).lean().exec()
      return record ? toPost(record) : null
    },
    findByMutation,
    async create(input) {
      try {
        return await connection.transaction(async (session) => {
          const prior = await PostModel.findOne({ authorUid: input.authorUid, clientMutationId: input.clientMutationId }).session(session).lean().exec()
          if (prior) {
            if (!identical(prior, input)) throw conflict()
            return { post: toPost(prior), created: false }
          }
          const counter = await Counter.findOneAndUpdate({ _id: 'posts' }, { $inc: { value: 1 } }, { new: true, session }).lean().exec()
          if (!counter || !Number.isSafeInteger(counter.value) || counter.value <= 0) {
            throw new AppError(503, 'FEED_UNAVAILABLE', 'Feed sequencing is unavailable.')
          }
          const document = new PostModel({ ...input, revision: counter.value })
          await document.save({ session })
          return { post: toPost(document), created: true }
        }, { readConcern: { level: 'snapshot' }, writeConcern: { w: 'majority' } })
      } catch (error) {
        const code = databaseCode.safeParse(error)
        if (!code.success || code.data.code !== 11000) throw error
        const prior = await PostModel.findOne({ authorUid: input.authorUid, clientMutationId: input.clientMutationId }).lean().exec()
        if (prior && identical(prior, input)) return { post: toPost(prior), created: false }
        throw conflict()
      }
    },
    async list({ limit, cursor }: FeedQuery) {
      const high = await watermark()
      const before = cursor ? decodeCursor(cursor) : null
      const snapshot = before?.snapshot ?? high
      if (snapshot > high) throw new AppError(400, 'INVALID_CURSOR', 'Feed cursor is ahead of this server.')
      const filter: FilterQuery<PostRecord> = { revision: { $lte: snapshot } }
      if (before) filter.$or = [
        { createdAt: { $lt: new Date(before.createdAt) } },
        { createdAt: new Date(before.createdAt), _id: { $lt: new Types.ObjectId(before.id) } },
      ]
      const rows = await PostModel.find(filter).sort({ createdAt: -1, _id: -1 }).limit(limit + 1).lean().exec()
      const items = rows.slice(0, limit).map(toPost)
      const last = items.at(-1)
      return feedResponseSchema.parse({
        items, syncCursor: String(snapshot),
        nextCursor: rows.length > limit && last ? encodeCursor({ snapshot, createdAt: last.createdAt, id: last._id }) : null,
      })
    },
    async delta({ after, limit }: DeltaQuery) {
      const high = await watermark()
      if (after > high) throw new AppError(400, 'INVALID_CURSOR', 'Delta cursor is ahead of this server.')
      const rows = await PostModel.find({ revision: { $gt: after, $lte: high } }).sort({ revision: 1 }).limit(limit + 1).lean().exec()
      const items = rows.slice(0, limit).map(toPost)
      const hasMore = rows.length > limit
      return deltaResponseSchema.parse({ items, hasMore, syncCursor: String(hasMore ? items.at(-1)?.revision ?? after : high) })
    },
  }
}

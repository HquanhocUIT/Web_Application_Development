import * as z from 'zod/mini'

export const MAX_MEDIA_BYTES = 10 * 1024 * 1024
export const FEED_CHANNEL = 'private-justice-feed'
export const contentTypeSchema = z.enum(['image/jpeg', 'image/png', 'image/webp', 'video/mp4'])
export const objectIdSchema = z.string().check(z.regex(/^[a-f0-9]{24}$/))
export const uuidSchema = z.uuid()
export const sequenceSchema = z.int().check(z.nonnegative(), z.maximum(Number.MAX_SAFE_INTEGER))
export const sequenceTextSchema = z.string().check(z.maxLength(16), z.regex(/^(0|[1-9]\d*)$/),
  z.refine((value) => Number.isSafeInteger(Number(value))))
export const httpsUrlSchema = z.url().check(z.maxLength(2048), z.refine((value) => {
  try {
    const url = new URL(value)
    return url.protocol === 'https:' && !url.username && !url.password && !url.hash
  } catch { return false }
}, 'Use an HTTPS URL without credentials or a fragment.'))

// Zod Mini retains runtime validation with a tree-shakable functional API.
export const signMediaSchema = z.strictObject({
  contentType: contentTypeSchema,
  size: z.int().check(z.minimum(1), z.maximum(MAX_MEDIA_BYTES)),
})
export const createPostSchema = z.strictObject({
  uploadId: uuidSchema,
  clientMutationId: uuidSchema,
  caption: z.string().check(z.trim(), z.minLength(1), z.maxLength(5000)),
  altText: z.string().check(z.trim(), z.minLength(1), z.maxLength(1000)),
})
const limitSchema = z._default(z.pipe(
  z.pipe(z.string().check(z.regex(/^[1-9]\d?$/)), z.transform(Number)),
  z.int().check(z.minimum(1), z.maximum(50)),
), 20)
export const feedQuerySchema = z.strictObject({
  limit: limitSchema,
  cursor: z.optional(z.string().check(z.minLength(1), z.maxLength(1024), z.regex(/^[A-Za-z0-9_-]+$/))),
})
export const deltaQuerySchema = z.strictObject({
  limit: limitSchema,
  after: z._default(z.pipe(sequenceTextSchema, z.transform(Number)), 0),
})
export const feedCursorSchema = z.strictObject({ snapshot: sequenceSchema, createdAt: z.iso.datetime(), id: objectIdSchema })
export const pusherAuthSchema = z.strictObject({
  socket_id: z.string().check(z.maxLength(80), z.regex(/^\d+\.\d+$/)),
  channel_name: z.string().check(z.minLength(1), z.maxLength(200)),
})
export const postSchema = z.strictObject({
  _id: objectIdSchema,
  authorUid: z.string().check(z.minLength(1), z.maxLength(128)),
  clientMutationId: uuidSchema,
  caption: z.string().check(z.minLength(1), z.maxLength(5000)),
  altText: z.string().check(z.minLength(1), z.maxLength(1000)),
  mediaUrl: httpsUrlSchema,
  contentType: contentTypeSchema,
  size: signMediaSchema.shape.size,
  revision: sequenceSchema.check(z.positive()),
  createdAt: z.iso.datetime(),
  updatedAt: z.iso.datetime(),
})
export const postEventSchema = z.strictObject({
  type: z.literal('post.created'), post: z.pick(postSchema, { _id: true, revision: true, clientMutationId: true }),
})
export const feedResponseSchema = z.strictObject({
  items: z.array(postSchema).check(z.maxLength(50)),
  nextCursor: z.nullable(z.string().check(z.maxLength(1024))),
  syncCursor: sequenceTextSchema,
})
export const deltaResponseSchema = z.strictObject({
  items: z.array(postSchema).check(z.maxLength(50)), syncCursor: sequenceTextSchema, hasMore: z.boolean(),
})
export const signedMediaSchema = z.strictObject({
  uploadId: uuidSchema, method: z.literal('POST'), url: httpsUrlSchema,
  fields: z.record(z.string().check(z.maxLength(256)), z.string().check(z.maxLength(8192))),
  expiresIn: z.literal(120), expiresAt: z.iso.datetime(),
})
export const createdPostResponseSchema = z.strictObject({
  post: postSchema, created: z.boolean(), realtime: z.enum(['published', 'pending']),
})
export const composerSchema = z.strictObject({ caption: createPostSchema.shape.caption, altText: createPostSchema.shape.altText })
export const signInSchema = z.strictObject({ email: z.email().check(z.maxLength(254)), password: z.string().check(z.minLength(1), z.maxLength(128)) })
export const signUpSchema = z.extend(signInSchema, {
  name: z.string().check(z.trim(), z.minLength(1), z.maxLength(60)), password: z.string().check(z.minLength(6), z.maxLength(128)),
})
export const storySelectionSchema = z.string().check(z.minLength(1), z.maxLength(64), z.regex(/^[a-z0-9-]+$/))
export const playerFilterSchema = z.enum(['all', 'himass', 'tanvuu'])
export const mediaFileSchema = z.custom<File>((value) => typeof File !== 'undefined' && value instanceof File, 'Select a file.')
  .check(z.refine((file) => typeof File !== 'undefined' && file instanceof File && signMediaSchema.safeParse({ contentType: file.type, size: file.size }).success, 'Unsupported media type or size.'))

export type ContentType = z.infer<typeof contentTypeSchema>
export type SignMediaInput = z.infer<typeof signMediaSchema>
export type CreatePostInput = z.infer<typeof createPostSchema>
export type Post = z.infer<typeof postSchema>
export type PostEvent = z.infer<typeof postEventSchema>
export type SignedMedia = z.infer<typeof signedMediaSchema>
export type FeedQuery = z.infer<typeof feedQuerySchema>
export type DeltaQuery = z.infer<typeof deltaQuerySchema>
export type FeedResponse = z.infer<typeof feedResponseSchema>
export type DeltaResponse = z.infer<typeof deltaResponseSchema>
export type FeedCursor = z.infer<typeof feedCursorSchema>
export type CreatedPostResponse = z.infer<typeof createdPostResponseSchema>

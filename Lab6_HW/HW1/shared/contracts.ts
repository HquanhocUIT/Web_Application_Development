import { z } from 'zod'

export const MAX_MEDIA_BYTES = 10 * 1024 * 1024
export const FEED_CHANNEL = 'private-justice-feed'
export const contentTypeSchema = z.enum(['image/jpeg', 'image/png', 'image/webp', 'video/mp4'])
export const objectIdSchema = z.string().regex(/^[a-f0-9]{24}$/)
export const uuidSchema = z.uuid()
export const sequenceSchema = z.number().int().nonnegative().max(Number.MAX_SAFE_INTEGER)
export const sequenceTextSchema = z.string().max(16).regex(/^(0|[1-9]\d*)$/)
  .refine((value) => Number.isSafeInteger(Number(value)))
export const httpsUrlSchema = z.string().max(2048).url().refine((value) => {
  const url = new URL(value)
  return url.protocol === 'https:' && !url.username && !url.password && !url.hash
}, 'Use an HTTPS URL without credentials or a fragment.')

// Adapted from prior-lab Zod patterns; all HW1 request objects reject unknown fields.
export const signMediaSchema = z.strictObject({
  contentType: contentTypeSchema,
  size: z.number().int().min(1).max(MAX_MEDIA_BYTES),
})
export const createPostSchema = z.strictObject({
  uploadId: uuidSchema,
  clientMutationId: uuidSchema,
  caption: z.string().trim().min(1).max(5000),
  altText: z.string().trim().min(1).max(1000),
})
const limitSchema = z.string().regex(/^[1-9]\d?$/).transform(Number).pipe(z.number().int().min(1).max(50)).default(20)
export const feedQuerySchema = z.strictObject({
  limit: limitSchema,
  cursor: z.string().min(1).max(1024).regex(/^[A-Za-z0-9_-]+$/).optional(),
})
export const deltaQuerySchema = z.strictObject({
  limit: limitSchema,
  after: sequenceTextSchema.transform(Number).default(0),
})
export const feedCursorSchema = z.strictObject({ snapshot: sequenceSchema, createdAt: z.iso.datetime(), id: objectIdSchema })
export const pusherAuthSchema = z.strictObject({
  socket_id: z.string().max(80).regex(/^\d+\.\d+$/),
  channel_name: z.string().min(1).max(200),
})

export const postSchema = z.strictObject({
  _id: objectIdSchema,
  authorUid: z.string().min(1).max(128),
  clientMutationId: uuidSchema,
  caption: z.string().min(1).max(5000),
  altText: z.string().min(1).max(1000),
  mediaUrl: httpsUrlSchema,
  contentType: contentTypeSchema,
  size: signMediaSchema.shape.size,
  revision: sequenceSchema.refine((value) => value > 0),
  createdAt: z.iso.datetime(),
  updatedAt: z.iso.datetime(),
})
// Keep notifications bounded regardless of caption Unicode size; fetch actual deltas by revision.
export const postEventSchema = z.strictObject({
  type: z.literal('post.created'), post: postSchema.pick({ _id: true, revision: true, clientMutationId: true }),
})
export const feedResponseSchema = z.strictObject({
  items: z.array(postSchema).max(50),
  nextCursor: z.string().max(1024).nullable(),
  syncCursor: sequenceTextSchema,
})
export const deltaResponseSchema = z.strictObject({
  items: z.array(postSchema).max(50), syncCursor: sequenceTextSchema, hasMore: z.boolean(),
})
export const signedMediaSchema = z.strictObject({
  uploadId: uuidSchema, method: z.literal('POST'), url: httpsUrlSchema,
  fields: z.record(z.string().max(256), z.string().max(8192)),
  expiresIn: z.literal(120), expiresAt: z.iso.datetime(),
})
export const createdPostResponseSchema = z.strictObject({
  post: postSchema, created: z.boolean(), realtime: z.enum(['published', 'pending']),
})
export const composerSchema = z.strictObject({
  caption: createPostSchema.shape.caption, altText: createPostSchema.shape.altText,
})

export const signInSchema = z.strictObject({ email: z.email().max(254), password: z.string().min(1).max(128) })
export const signUpSchema = signInSchema.extend({
  name: z.string().trim().min(1).max(60), password: z.string().min(6).max(128),
})
export const storySelectionSchema = z.string().min(1).max(64).regex(/^[a-z0-9-]+$/)
export const playerFilterSchema = z.enum(['all', 'himass', 'tanvuu'])
export const mediaFileSchema = z.custom<File>((value) => typeof File !== 'undefined' && value instanceof File, 'Select a file.')
  .refine((file) => signMediaSchema.safeParse({ contentType: file.type, size: file.size }).success, 'Unsupported media type or size.')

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

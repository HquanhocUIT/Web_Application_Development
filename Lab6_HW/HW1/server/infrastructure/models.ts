import { Schema, type Connection, type InferSchemaType } from 'mongoose'
import { MAX_MEDIA_BYTES } from '../../shared/contracts.js'

// Adapted from Lab6_Ex/Ex1/src/posts.js; community index has no author prefix.
export const postModelSchema = new Schema({
  authorUid: { type: String, required: true, maxlength: 128, immutable: true },
  uploadId: { type: String, required: true, immutable: true },
  clientMutationId: { type: String, required: true, immutable: true },
  caption: { type: String, required: true, trim: true, maxlength: 5000, immutable: true },
  altText: { type: String, required: true, trim: true, maxlength: 1000, immutable: true },
  mediaUrl: { type: String, required: true, maxlength: 2048, immutable: true },
  contentType: { type: String, enum: ['image/jpeg', 'image/png', 'image/webp', 'video/mp4'], required: true, immutable: true },
  size: { type: Number, required: true, min: 1, max: MAX_MEDIA_BYTES, immutable: true },
  revision: { type: Number, required: true, min: 1, max: Number.MAX_SAFE_INTEGER, immutable: true },
}, { timestamps: true, strict: 'throw', versionKey: false })

postModelSchema.index({ createdAt: -1, _id: -1 })
postModelSchema.index({ revision: 1 }, { unique: true })
postModelSchema.index({ authorUid: 1, clientMutationId: 1 }, { unique: true })
postModelSchema.index({ uploadId: 1 }, { unique: true })

const counterSchema = new Schema({
  _id: { type: String, required: true },
  value: { type: Number, required: true, min: 0, max: Number.MAX_SAFE_INTEGER },
}, { strict: 'throw', versionKey: false })

export type PostRecord = InferSchemaType<typeof postModelSchema>
export function createModels(connection: Connection) {
  return {
    Post: connection.model('Post', postModelSchema),
    Counter: connection.model('FeedCounter', counterSchema),
  }
}
export type Models = ReturnType<typeof createModels>

import { Schema, type Connection } from 'mongoose'
import { contentTypeSchema } from '../../shared/contracts.js'
import type { UploadRepository } from '../application/media.js'

const uploadSchema = new Schema({
  _id: { type: String, required: true },
  ownerUid: { type: String, required: true, maxlength: 128 },
  key: { type: String, required: true },
  contentType: { type: String, required: true, enum: contentTypeSchema.options },
  size: { type: Number, required: true, min: 1, max: 10 * 1024 * 1024 },
  completionExpiresAt: { type: Date, required: true },
}, { timestamps: true, strict: 'throw', versionKey: false })
uploadSchema.index({ key: 1 }, { unique: true })

export async function createUploadRepository(connection: Connection): Promise<UploadRepository> {
  const Upload = connection.model('IssuedUpload', uploadSchema)
  await Upload.init()
  return {
    async issue({ uploadId, ...input }) { await Upload.create({ _id: uploadId, ...input }) },
    async get(uploadId) {
      const record = await Upload.findById(uploadId).lean().exec()
      return record ? {
        uploadId: record._id, ownerUid: record.ownerUid, key: record.key,
        contentType: contentTypeSchema.parse(record.contentType), size: record.size, completionExpiresAt: record.completionExpiresAt,
      } : null
    },
  }
}

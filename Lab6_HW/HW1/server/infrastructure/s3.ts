import { HeadObjectCommand, type S3Client } from '@aws-sdk/client-s3'
import { createPresignedPost } from '@aws-sdk/s3-presigned-post'
import { z } from 'zod'
import { httpsUrlSchema } from '../../shared/contracts.js'
import type { MediaStorage } from '../application/media.js'
import { AppError } from '../domain/errors.js'

const metadataSchema = z.object({ $metadata: z.object({ httpStatusCode: z.number() }) })

// Adapted from Lab6_Ex/Ex1/src/upload.js. Uses the established SDK unchanged.
export function createS3Storage(s3: S3Client, bucket: string, cdnBase: string): MediaStorage {
  const base = new URL(httpsUrlSchema.parse(cdnBase))
  if (base.search || base.hash) throw new Error('CDN_BASE_URL must be a base URL without query or fragment.')
  if (!base.pathname.endsWith('/')) base.pathname += '/'
  return {
    async sign(uid, uploadId, { contentType, size }) {
      const key = `uploads/${Buffer.from(uid, 'utf8').toString('base64url')}/${uploadId}`
      try {
        const { url, fields } = await createPresignedPost(s3, {
          Bucket: bucket, Key: key, Expires: 120,
          Fields: { 'Content-Type': contentType },
          Conditions: [{ 'Content-Type': contentType }, ['content-length-range', size, size]],
        })
        return { key, method: 'POST', url, fields, expiresIn: 120 }
      } catch {
        throw new AppError(503, 'STORAGE_UNAVAILABLE', 'Media signing is temporarily unavailable.')
      }
    },
    async inspect(key) {
      try {
        const result = await s3.send(new HeadObjectCommand({ Bucket: bucket, Key: key }))
        if (!result.VersionId || result.VersionId === 'null') {
          throw new AppError(503, 'MEDIA_VERSIONING_REQUIRED', 'Media storage must provide immutable object versions.')
        }
        if (!result.ContentType || !Number.isSafeInteger(result.ContentLength) || result.ContentLength === undefined) return null
        return { contentType: result.ContentType, size: result.ContentLength, versionId: result.VersionId }
      } catch (error) {
        if (error instanceof AppError) throw error
        const metadata = metadataSchema.safeParse(error)
        if (metadata.success && metadata.data.$metadata.httpStatusCode === 404) return null
        throw new AppError(503, 'STORAGE_UNAVAILABLE', 'Media verification is temporarily unavailable.')
      }
    },
    urlFor(key, versionId) {
      const url = new URL(key, base)
      url.searchParams.set('versionId', versionId)
      return httpsUrlSchema.parse(url.href)
    },
  }
}

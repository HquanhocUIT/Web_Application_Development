import { randomUUID } from 'node:crypto'
import { signedMediaSchema, type SignMediaInput, type SignedMedia } from '../../shared/contracts.js'

export interface IssuedUpload extends SignMediaInput {
  uploadId: string
  ownerUid: string
  key: string
  completionExpiresAt: Date
}
export interface UploadRepository {
  issue(upload: IssuedUpload): Promise<void>
  get(uploadId: string): Promise<IssuedUpload | null>
}
export interface StoredMedia { contentType: string; size: number; versionId: string }
export interface MediaStorage {
  sign(uid: string, uploadId: string, input: SignMediaInput): Promise<{
    key: string; method: 'POST'; url: string; fields: Record<string, string>; expiresIn: 120
  }>
  inspect(key: string): Promise<StoredMedia | null>
  urlFor(key: string, versionId: string): string
}
export interface SigningService { sign(uid: string, input: SignMediaInput): Promise<SignedMedia> }

export function createSigningService(uploads: UploadRepository, storage: MediaStorage, now = () => new Date()): SigningService {
  return {
    async sign(uid, input) {
      const issuedAt = now()
      const uploadId = randomUUID()
      const { key, ...policy } = await storage.sign(uid, uploadId, input)
      const response = signedMediaSchema.parse({ ...policy, uploadId, expiresAt: new Date(issuedAt.getTime() + 120_000).toISOString() })
      await uploads.issue({ ...input, uploadId, ownerUid: uid, key, completionExpiresAt: new Date(issuedAt.getTime() + 3_600_000) })
      return response
    },
  }
}

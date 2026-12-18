import { randomUUID } from 'node:crypto'
import { HeadObjectCommand, PutObjectCommand } from '@aws-sdk/client-s3'
import { createPresignedPost } from '@aws-sdk/s3-presigned-post'

const EXPIRES_IN = 120

function objectKey(prefix, uid) {
  return `${prefix}/${Buffer.from(uid, 'utf8').toString('base64url')}/${randomUUID()}`
}

export function createCdnUrlBuilder(value) {
  const base = new URL(value)
  if (base.protocol !== 'https:' || base.username || base.password || base.search || base.hash) {
    throw new Error('CDN_BASE_URL must be an HTTPS base URL without credentials, query, or fragment.')
  }
  if (!base.pathname.endsWith('/')) base.pathname += '/'
  return (key) => new URL(key, base).href
}

export async function inspectS3Upload(s3, bucket, key) {
  try {
    const result = await s3.send(new HeadObjectCommand({ Bucket: bucket, Key: key }))
    return { contentType: result.ContentType, size: result.ContentLength }
  } catch (error) {
    if ([403, 404].includes(error.$metadata?.httpStatusCode)) return null
    throw error
  }
}

export async function signS3Upload(s3, bucket, { uid, contentType, size }) {
  const key = objectKey('uploads', uid)
  const { url, fields } = await createPresignedPost(s3, {
    Bucket: bucket,
    Key: key,
    Expires: EXPIRES_IN,
    Fields: { 'Content-Type': contentType },
    Conditions: [{ 'Content-Type': contentType }, ['content-length-range', size, size]],
  })

  return { method: 'POST', url, fields, key, expiresIn: EXPIRES_IN }
}

export async function saveS3Avatar(s3, bucket, { uid, buffer, contentType }) {
  const key = objectKey('avatars', uid)
  await s3.send(new PutObjectCommand({ Bucket: bucket, Key: key, Body: buffer, ContentType: contentType }))
  return key
}

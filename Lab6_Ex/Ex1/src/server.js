import { S3Client } from '@aws-sdk/client-s3'
import { initializeApp } from 'firebase-admin/app'
import { getAuth } from 'firebase-admin/auth'
import mongoose from 'mongoose'
import { createApp } from './app.js'
import { createPostService } from './posts.js'
import { createCdnUrlBuilder, inspectS3Upload, saveS3Avatar, signS3Upload } from './upload.js'

const { FIREBASE_PROJECT_ID, AWS_REGION, S3_BUCKET, MONGODB_URI, CDN_BASE_URL } = process.env
if (!FIREBASE_PROJECT_ID || !AWS_REGION || !S3_BUCKET || !MONGODB_URI || !CDN_BASE_URL) {
  throw new Error('Set FIREBASE_PROJECT_ID, AWS_REGION, S3_BUCKET, MONGODB_URI, and CDN_BASE_URL before starting Ex1.')
}

const host = process.env.HOST ?? '127.0.0.1'
const port = Number(process.env.PORT ?? 3001)
const firebaseAuth = getAuth(initializeApp({ projectId: FIREBASE_PROJECT_ID }))
const s3 = new S3Client({ region: AWS_REGION })
const imageUrlFor = createCdnUrlBuilder(CDN_BASE_URL)
const mongo = await mongoose.createConnection(MONGODB_URI, {
  dbName: process.env.MONGODB_DB ?? 'lab6_ex1',
  autoIndex: false,
}).asPromise()
const posts = createPostService(mongo, (key) => inspectS3Upload(s3, S3_BUCKET, key))
await posts.prepare()
const app = createApp({
  firebaseAuth,
  signUpload: (request) => signS3Upload(s3, S3_BUCKET, request),
  saveAvatar: (request) => saveS3Avatar(s3, S3_BUCKET, request),
  imageUrlFor,
  posts,
})

app.listen(port, host, () => console.log(`Ex1 upload API listening on http://${host}:${port}`))

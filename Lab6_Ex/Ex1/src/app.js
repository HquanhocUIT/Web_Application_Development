import express from 'express'
import { MulterError } from 'multer'
import { detectAvatarType, MAX_AVATAR_BYTES, receiveAvatar } from './avatar.js'
import { PostError } from './posts.js'

const CONTENT_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp', 'application/pdf'])
const MAX_UPLOAD_BYTES = 10 * 1024 * 1024
const INVALID_TOKEN_CODES = new Set([
  'auth/argument-error',
  'auth/invalid-argument',
  'auth/invalid-id-token',
  'auth/id-token-expired',
  'auth/id-token-revoked',
  'auth/user-disabled',
  'auth/user-not-found',
])

export function createApp({ firebaseAuth, signUpload, saveAvatar, imageUrlFor, posts }) {
  const app = express()
  app.disable('x-powered-by')

  function rejectToken(res, message) {
    return res.set('WWW-Authenticate', 'Bearer').status(401).json({ error: message })
  }

  async function requireFirebaseUser(req, res, next) {
    res.set('Cache-Control', 'no-store')
    const token = req.get('Authorization')?.match(/^Bearer ([^\s,]+)$/i)?.[1]
    if (!token) return rejectToken(res, 'A Firebase ID token is required.')

    try {
      const { uid } = await firebaseAuth.verifyIdToken(token, true)
      res.locals.uid = uid
    } catch (error) {
      if (INVALID_TOKEN_CODES.has(error?.code)) {
        return rejectToken(res, 'The Firebase ID token is invalid.')
      }
      throw error
    }
    return next()
  }

  app.post('/api/v1/uploads/sign', requireFirebaseUser, express.json({ limit: '4kb' }), async (req, res) => {
    const { contentType, size } = req.body ?? {}
    if (!CONTENT_TYPES.has(contentType)) {
      return res.status(400).json({ error: 'Unsupported upload MIME type.' })
    }
    if (!Number.isSafeInteger(size) || size < 1 || size > MAX_UPLOAD_BYTES) {
      return res.status(400).json({ error: `File size must be between 1 and ${MAX_UPLOAD_BYTES} bytes.` })
    }

    const uid = res.locals.uid
    const upload = await signUpload({ uid, contentType, size })
    const imageUrl = imageUrlFor(upload.key)
    await posts.recordUpload({ imageUrl, key: upload.key, uid, contentType, size })
    return res.json({ ...upload, imageUrl })
  })

  app.post('/api/v1/posts', requireFirebaseUser, express.json({ limit: '32kb' }), async (req, res) => {
    if (!req.is('application/json')) {
      return res.status(415).json({ error: 'Gửi metadata bài đăng dưới dạng JSON.' })
    }
    const { post, created } = await posts.create(res.locals.uid, req.body)
    return res.status(created ? 201 : 200).json(post)
  })

  app.get('/api/v1/posts', requireFirebaseUser, async (req, res) => {
    return res.json(await posts.list(res.locals.uid))
  })

  app.post('/api/v1/uploads/avatar', requireFirebaseUser, receiveAvatar, async (req, res) => {
    if (!req.file) return res.status(400).json({ error: 'Vui lòng gửi ảnh trong trường avatar.' })
    const { buffer, size } = req.file
    if (size > MAX_AVATAR_BYTES) {
      return res.status(413).json({ error: 'Ảnh đại diện vượt quá 5 MiB.' })
    }
    const contentType = detectAvatarType(buffer)
    if (!contentType) {
      return res.status(415).json({ error: 'Nội dung ảnh phải là JPEG, PNG hoặc WebP.' })
    }
    const key = await saveAvatar({ uid: res.locals.uid, buffer, contentType })
    return res.status(201).json({ imageUrl: imageUrlFor(key) })
  })

  app.use((error, req, res, next) => {
    if (res.headersSent) return next(error)

    if (error instanceof PostError) {
      return res.status(error.status).json({ error: error.message })
    }
    if (error instanceof MulterError) {
      if (error.code === 'LIMIT_FILE_SIZE') {
        return res.status(413).json({ error: 'Ảnh đại diện vượt quá 5 MiB.' })
      }
      return res.status(400).json({ error: 'Chỉ gửi một ảnh trong trường avatar.' })
    }
    if (error.type === 'entity.parse.failed') {
      return res.status(400).json({ error: 'Invalid JSON.' })
    }
    if (error.type === 'entity.too.large') {
      return res.status(413).json({ error: 'Request body is too large.' })
    }
    if (error.status === 415) {
      return res.status(415).json({ error: 'Unsupported request encoding.' })
    }
    const message = {
      '/api/v1/uploads/sign': 'Unable to issue an upload signature.',
      '/api/v1/uploads/avatar': 'Không thể lưu ảnh đại diện.',
    }[req.path] ?? 'Không thể xử lý bài đăng.'
    return res.status(500).json({ error: message })
  })

  return app
}

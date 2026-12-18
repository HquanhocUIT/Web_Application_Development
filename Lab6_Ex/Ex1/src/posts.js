import { Schema } from 'mongoose'

const IMAGE_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp'])

const postSchema = new Schema({
  _id: String,
  authorUid: { type: String, required: true },
  mediaUrl: { type: String, required: true, maxlength: 2048 },
  caption: { type: String, required: true, trim: true, maxlength: 5000 },
  title: { type: String, trim: true, maxlength: 200, default: '' },
}, { strict: 'throw', timestamps: true, versionKey: false })

postSchema.index({ authorUid: 1, createdAt: -1, _id: -1 })

const issuedUploadSchema = new Schema({
  _id: String,
  key: { type: String, required: true },
  uid: { type: String, required: true },
  contentType: { type: String, required: true },
  size: { type: Number, required: true },
  issuedAt: { type: Date, default: Date.now },
}, { strict: 'throw', versionKey: false })

export class PostError extends Error {
  constructor(status, message) {
    super(message)
    this.status = status
  }
}

function view({ _id, title, authorUid, mediaUrl, caption, createdAt, updatedAt }) {
  return { id: _id, title, authorUid, mediaUrl, caption, createdAt, updatedAt, imageUrl: mediaUrl, content: caption }
}

export function createPostService(connection, inspectUpload) {
  const IssuedUpload = connection.model('IssuedUpload', issuedUploadSchema, 'issuedUploads')
  const Post = connection.model('Post', postSchema, 'posts')

  return {
    async prepare() {
      await Post.collection.updateMany({
        authorUid: { $exists: false },
        uid: { $type: 'string' },
        imageUrl: { $type: 'string' },
        content: { $type: 'string' },
      }, [{
        $set: { authorUid: '$uid', mediaUrl: '$imageUrl', caption: '$content', updatedAt: '$createdAt' },
      }])
      await Post.createIndexes()
    },

    recordUpload({ imageUrl, ...upload }) {
      return IssuedUpload.create({ _id: imageUrl, ...upload })
    },

    async create(uid, body) {
      const { imageUrl, mediaUrl = imageUrl, title = '', content, caption = content } = body ?? {}
      if (typeof mediaUrl !== 'string' || !mediaUrl || mediaUrl.length > 2048 ||
          typeof title !== 'string' || title.length > 200 ||
          typeof caption !== 'string' || !caption.trim() || caption.length > 5000) {
        throw new PostError(400, 'URL ảnh, tiêu đề hoặc nội dung không hợp lệ.')
      }

      const upload = await IssuedUpload.findOne({ _id: mediaUrl, uid }).lean().exec()
      if (!upload) throw new PostError(403, 'URL ảnh chưa được cấp cho tài khoản này.')
      if (!IMAGE_TYPES.has(upload.contentType)) throw new PostError(400, 'Bài đăng cần ảnh JPEG, PNG hoặc WebP.')

      const object = await inspectUpload(upload.key)
      if (!object || object.contentType !== upload.contentType || object.size !== upload.size) {
        throw new PostError(409, 'Storage chưa xác nhận ảnh đã tải lên đúng MIME và kích thước.')
      }

      const draft = { authorUid: uid, title: title.trim(), caption: caption.trim(), mediaUrl }
      const now = new Date()
      const result = await Post.findOneAndUpdate(
        { _id: upload.key },
        { $setOnInsert: { ...draft, createdAt: now, updatedAt: now } },
        { upsert: true, returnDocument: 'after', includeResultMetadata: true, runValidators: true, timestamps: false },
      ).lean().exec()
      const post = result.value
      if (post.title !== draft.title || post.caption !== draft.caption) {
        throw new PostError(409, 'Ảnh này đã được dùng cho một bài đăng khác.')
      }
      return { post: view(post), created: !result.lastErrorObject.updatedExisting }
    },

    async list(uid) {
      const items = await Post.find({ authorUid: uid }).sort({ createdAt: -1, _id: -1 }).limit(50).lean().exec()
      return items.map(view)
    },
  }
}

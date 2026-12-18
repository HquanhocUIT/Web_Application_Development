import assert from 'node:assert/strict'
import { test } from 'node:test'
import { createPostService } from '../src/posts.js'
import { createCdnUrlBuilder } from '../src/upload.js'

test('posts use an issued CDN URL, verified object metadata, and one record per upload', async () => {
  const issued = new Map()
  const stored = new Map()
  let object
  const query = (result) => ({ lean: () => ({ exec: async () => result }) })
  const service = createPostService({
    model(name, schema) {
      assert.equal(schema.options.strict, 'throw')
      if (name === 'IssuedUpload') {
        return {
          create: async (entry) => issued.set(entry._id, entry),
          findOne: ({ _id, uid }) => query(issued.get(_id)?.uid === uid ? issued.get(_id) : null),
        }
      }
      assert.equal(schema.options.timestamps, true)
      assert.deepEqual(schema.indexes()[0][0], { authorUid: 1, createdAt: -1, _id: -1 })
      return {
        findOneAndUpdate({ _id }, { $setOnInsert }) {
          const updatedExisting = stored.has(_id)
          if (!updatedExisting) stored.set(_id, { _id, ...$setOnInsert })
          return query({ value: stored.get(_id), lastErrorObject: { updatedExisting } })
        },
      }
    },
  }, async (key) => {
    assert.equal(key, upload.key)
    return object
  })

  const imageUrl = createCdnUrlBuilder('https://cdn.example.test/media')('uploads/user/object')
  const draft = { imageUrl, title: 'Bài mới', content: 'Nội dung bài đăng' }
  const upload = { imageUrl, key: 'uploads/user/object', uid: 'user', contentType: 'image/png', size: 123 }
  assert.equal(imageUrl, 'https://cdn.example.test/media/uploads/user/object')
  await service.recordUpload(upload)

  await assert.rejects(service.create('other-user', draft), { status: 403 })
  await assert.rejects(service.create('user', { ...draft, imageUrl: `${imageUrl}?signature=x` }), { status: 403 })
  await assert.rejects(service.create('user', draft), { status: 409 })
  object = { contentType: upload.contentType, size: upload.size + 1 }
  await assert.rejects(service.create('user', draft), { status: 409 })
  object = { contentType: upload.contentType, size: upload.size }

  const first = await service.create('user', { ...draft, authorUid: 'other-user' })
  assert.equal(first.created, true)
  assert.equal(first.post.imageUrl, imageUrl)
  assert.equal(first.post.mediaUrl, imageUrl)
  assert.equal(first.post.authorUid, 'user')
  assert.equal(stored.size, 1)
  assert.deepEqual(Object.keys(stored.get(upload.key)).sort(), ['_id', 'authorUid', 'caption', 'createdAt', 'mediaUrl', 'title', 'updatedAt'])
  assert.deepEqual(await service.create('user', draft), { created: false, post: first.post })
  await assert.rejects(service.create('user', { ...draft, title: 'Bài khác' }), { status: 409 })
})

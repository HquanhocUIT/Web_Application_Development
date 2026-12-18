import { once } from 'node:events'
import { createServer } from 'node:http'
import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'
import { createServer as createViteServer } from 'vite'
import { createApp } from '../../../Ex1/src/app.js'
import { createPostService } from '../../../Ex1/src/posts.js'
import { signS3Upload } from '../../../Ex1/src/upload.js'

const requireEx1 = createRequire(new URL('../../../Ex1/package.json', import.meta.url))
const { S3Client } = requireEx1('@aws-sdk/client-s3')
const labRoot = fileURLToPath(new URL('../../../', import.meta.url))
const firebaseEntry = fileURLToPath(new URL('./firebase.js', import.meta.url))
const define = Object.fromEntries(['API_KEY', 'AUTH_DOMAIN', 'PROJECT_ID', 'APP_ID'].map((name) => [
  `import.meta.env.VITE_FIREBASE_${name}`, JSON.stringify(`public-test-${name.toLowerCase()}`),
]))
const resolve = { alias: { 'firebase/app': firebaseEntry, 'firebase/auth': firebaseEntry } }
const ex0Origin = 'http://127.0.0.1:4310'
const ex1Origin = 'http://127.0.0.1:4311'

function inMemoryModels() {
  const issued = new Map()
  const posts = new Map()
  const query = (read) => ({ lean: () => ({ exec: async () => read() }) })

  return {
    model(name) {
      if (name === 'IssuedUpload') {
        return {
          create: async (entry) => issued.set(entry._id, entry),
          findOne: ({ _id, uid }) => query(() => issued.get(_id)?.uid === uid ? issued.get(_id) : null),
        }
      }
      return {
        findOneAndUpdate: ({ _id }, { $setOnInsert }) => query(() => {
          const updatedExisting = posts.has(_id)
          if (!updatedExisting) posts.set(_id, { _id, ...$setOnInsert })
          return { value: posts.get(_id), lastErrorObject: { updatedExisting } }
        }),
        find: ({ authorUid }) => ({ sort: () => ({ limit: (count) => query(() => [...posts.values()]
          .filter((post) => post.authorUid === authorUid)
          .sort((a, b) => b.createdAt - a.createdAt || b._id.localeCompare(a._id)).slice(0, count)) }) }),
      }
    },
  }
}

const policies = new Map()
const objects = new Map()
const storage = createServer(async (req, res) => {
  if (req.method === 'POST') {
    res.setHeader('Access-Control-Allow-Origin', ex1Origin)
    if (req.headers.origin !== ex1Origin || req.headers.authorization) return res.writeHead(403).end()

    try {
      const form = await new Request(`http://${req.headers.host}/`, {
        method: 'POST', headers: req.headers, body: req, duplex: 'half',
      }).formData()
      const key = form.get('key')
      const file = form.get('file')
      const policy = policies.get(key)
      if (!policy || !(file instanceof File) || file.size !== policy.size || file.type !== policy.contentType ||
          !Object.entries(policy.fields).every(([field, value]) => form.get(field) === value)) {
        return res.writeHead(403).end()
      }
      objects.set(key, { buffer: Buffer.from(await file.arrayBuffer()), contentType: file.type, size: file.size })
      return res.writeHead(204).end()
    } catch {
      return res.writeHead(400).end()
    }
  }

  const file = req.url.startsWith('/media/') && objects.get(req.url.slice('/media/'.length))
  if (req.method !== 'GET' || !file) return res.writeHead(404).end()
  return res.writeHead(200, { 'Content-Type': file.contentType, 'Content-Length': file.size }).end(file.buffer)
})
storage.listen(0, '127.0.0.1')
await once(storage, 'listening')
const storageOrigin = `http://127.0.0.1:${storage.address().port}`

const s3 = new S3Client({
  region: 'us-east-1', endpoint: storageOrigin, forcePathStyle: true,
  credentials: { accessKeyId: 'local-test-access-key', secretAccessKey: 'local-test-secret' },
})
const app = createApp({
  firebaseAuth: { async verifyIdToken(token) {
    if (token !== 'test-id-token') throw Object.assign(new Error('Invalid test token'), { code: 'auth/invalid-id-token' })
    return { uid: 'test-author' }
  } },
  async signUpload(request) {
    const policy = await signS3Upload(s3, 'lab6-test-bucket', request)
    policies.set(policy.key, { ...policy, size: request.size, contentType: request.contentType })
    return policy
  },
  imageUrlFor: (key) => `${storageOrigin}/media/${key}`,
  posts: createPostService(inMemoryModels(), async (key) => objects.get(key)),
})

const ex1 = await createViteServer({
  root: fileURLToPath(new URL('../../../Ex1/frontend/', import.meta.url)), configFile: false, resolve, define,
  cacheDir: `${labRoot}Ex3/.npm-cache/vite-ex1`,
  server: { middlewareMode: true, hmr: false, fs: { allow: [labRoot] } },
})
app.use(ex1.middlewares)
const ex1Server = app.listen(Number(new URL(ex1Origin).port), '127.0.0.1')
await once(ex1Server, 'listening')

const ex0 = await createViteServer({
  root: fileURLToPath(new URL('../../../Ex0/', import.meta.url)), configFile: false, resolve, define,
  cacheDir: `${labRoot}Ex3/.npm-cache/vite-ex0`,
  server: { host: '127.0.0.1', port: Number(new URL(ex0Origin).port), strictPort: true, hmr: false, fs: { allow: [labRoot] } },
})
await ex0.listen()

async function close() {
  ex1Server.closeAllConnections()
  storage.closeAllConnections()
  ex1Server.close()
  storage.close()
  s3.destroy()
  await Promise.all([ex0.close(), ex1.close()])
}

process.once('SIGINT', close)
process.once('SIGTERM', close)

import type { Express } from 'express'
import { deltaQuerySchema, feedQuerySchema, objectIdSchema } from '../../shared/contracts.js'
import type { PostRepository } from '../application/posts.js'
import { AppError } from '../domain/errors.js'

export function registerPostReads(app: Express, posts: PostRepository): void {
  app.get('/api/v2/posts', async (req, res) => { res.json(await posts.list(feedQuerySchema.parse(req.query))) })
  // Must precede /:id so the literal delta route cannot be interpreted as an ObjectId.
  app.get('/api/v2/posts/delta', async (req, res) => { res.json(await posts.delta(deltaQuerySchema.parse(req.query))) })
  app.get('/api/v2/posts/:id', async (req, res) => {
    const post = await posts.get(objectIdSchema.parse(req.params.id))
    if (!post) throw new AppError(404, 'POST_NOT_FOUND', 'Post not found.')
    res.json({ post })
  })
}

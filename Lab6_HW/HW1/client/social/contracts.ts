import { z } from 'zod'
import { objectIdSchema, storySelectionSchema } from '../../shared/contracts.js'

export const feedModeSchema = z.enum(['demo', 'community'])
export const topicSchema = z.enum(['all', 'arena', 'community', 'creativity'])
export const feedControlsSchema = z.strictObject({
  mode: feedModeSchema, topic: topicSchema, savedOnly: z.boolean(), search: z.string().trim().max(100),
})
const authorSchema = z.strictObject({
  name: z.string().min(1).max(60), initials: z.string().regex(/^[A-Z]{2}$/),
  role: z.string().min(1).max(80), tone: z.enum(['sage', 'peach', 'lavender', 'sky']),
})
export const demoMediaSchema = z.enum(['/demo/arena.svg', '/demo/studio.svg', '/demo/meetup.svg', '/demo/night.svg'])
export const demoPostSchema = z.strictObject({
  _id: objectIdSchema, author: authorSchema, caption: z.string().min(1).max(5000),
  description: z.string().min(1).max(1000), media: demoMediaSchema, topic: topicSchema.exclude(['all']), createdAt: z.iso.datetime(),
})
export const storySchema = z.strictObject({
  _id: storySelectionSchema, author: authorSchema, title: z.string().min(1).max(80),
  body: z.string().min(1).max(1500), media: demoMediaSchema, description: z.string().min(1).max(500),
})
export type FeedMode = z.infer<typeof feedModeSchema>
export type FeedControls = z.infer<typeof feedControlsSchema>
export type DemoPost = z.infer<typeof demoPostSchema>
export type Story = z.infer<typeof storySchema>

export function selectedStory(stories: readonly Story[], input: unknown): Story | null {
  const parsed = storySelectionSchema.safeParse(input)
  return parsed.success ? stories.find((story) => story._id === parsed.data) ?? null : null
}
export function filterDemoPosts(posts: readonly DemoPost[], raw: FeedControls, saved: ReadonlySet<string>): DemoPost[] {
  const controls = feedControlsSchema.parse(raw)
  const search = controls.search.toLocaleLowerCase()
  return posts.filter((post) => (controls.topic === 'all' || post.topic === controls.topic)
    && (!controls.savedOnly || saved.has(post._id))
    && `${post.caption} ${post.author.name}`.toLocaleLowerCase().includes(search))
}

import * as z from 'zod/mini'
import { objectIdSchema, storySelectionSchema } from '../../shared/contracts.js'

export const feedModeSchema = z.enum(['demo', 'community'])
export const topicSchema = z.enum(['all', 'arena', 'community', 'creativity'])
export const feedControlsSchema = z.strictObject({
  mode: feedModeSchema, topic: topicSchema, savedOnly: z.boolean(), search: z.string().check(z.trim(), z.maxLength(100)),
})
const authorSchema = z.strictObject({
  name: z.string().check(z.minLength(1), z.maxLength(60)), initials: z.string().check(z.regex(/^[A-Z]{2}$/)),
  role: z.string().check(z.minLength(1), z.maxLength(80)), tone: z.enum(['sage', 'peach', 'lavender', 'sky']),
})
export const demoMediaSchema = z.enum(['/demo/arena.svg', '/demo/studio.svg', '/demo/meetup.svg', '/demo/night.svg'])
export const demoPostSchema = z.strictObject({
  _id: objectIdSchema, author: authorSchema, caption: z.string().check(z.minLength(1), z.maxLength(5000)),
  description: z.string().check(z.minLength(1), z.maxLength(1000)), media: demoMediaSchema, topic: z.enum(['arena', 'community', 'creativity']), createdAt: z.iso.datetime(),
})
export const storySchema = z.strictObject({
  _id: storySelectionSchema, author: authorSchema, title: z.string().check(z.minLength(1), z.maxLength(80)),
  body: z.string().check(z.minLength(1), z.maxLength(1500)), media: demoMediaSchema, description: z.string().check(z.minLength(1), z.maxLength(500)),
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

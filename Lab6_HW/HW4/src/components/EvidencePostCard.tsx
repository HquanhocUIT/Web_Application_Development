import { useId, useState } from 'react'
import { z } from 'zod'

export interface Post { _id: string; username: string; createdAt: string; mediaUrl: string; caption: string }
export interface PostCardProps { post: Post }
export const postSchema = z.object({
  _id: z.string().min(1).max(128), username: z.string().trim().min(1).max(80), createdAt: z.iso.datetime(),
  mediaUrl: z.string().refine((value) => {
    try { const url = new URL(value, 'https://local.invalid'); return (value.startsWith('https://') && url.protocol === 'https:' && !url.username && !url.password) || /^\/media\/[a-zA-Z0-9_.-]+$/.test(value) }
    catch { return false }
  }), caption: z.string().trim().min(1).max(2000),
})
const date = new Intl.DateTimeFormat('en', { dateStyle: 'medium', timeZone: 'UTC' })
// HW1 semantic post/time/pressed-state pattern, adapted to the exact HW4 contract.
export function EvidencePostCard({ post }: PostCardProps) {
  const [verified, setVerified] = useState(false)
  const [failed, setFailed] = useState(false)
  const id = useId()
  return <article className="post-card" aria-labelledby={`${id}-user`}>
    <header className="post-header"><span className="avatar" aria-hidden="true">{post.username.slice(0, 1)}</span><div><h3 id={`${id}-user`}>{post.username}</h3><time dateTime={post.createdAt}>{date.format(new Date(post.createdAt))} UTC</time></div><span className="tag">Community</span></header>
    {failed ? <p className="media-placeholder" role="status">Media preview unavailable.</p> : <img className="post-media" src={post.mediaUrl} alt={post.caption} loading="lazy" width="960" height="600" onError={() => setFailed(true)} />}
    <div className="post-body"><p>{post.caption}</p><button type="button" aria-pressed={verified} aria-describedby={`${id}-notice`} onClick={() => setVerified((value) => !value)}>{verified ? 'Evidence Verified' : 'Verify Evidence'}</button><p className="hint" id={`${id}-notice`}>Personal UI mark only. This does not authenticate the evidence.</p></div>
  </article>
}

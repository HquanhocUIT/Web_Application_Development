import { useId, useState } from 'react'
import * as z from 'zod/mini'

export interface Post { _id: string; username: string; createdAt: string; mediaUrl: string; caption: string }
export interface PostCardProps { post: Post }
export const postSchema = z.object({
  _id: z.string().check(z.minLength(1), z.maxLength(128)), username: z.string().check(z.trim(), z.minLength(1), z.maxLength(80)), createdAt: z.iso.datetime(),
  mediaUrl: z.string().check(z.refine((value) => {
    try { const url = new URL(value, 'https://local.invalid'); return (value.startsWith('https://') && url.protocol === 'https:' && !url.username && !url.password) || /^\/media\/[a-zA-Z0-9_-]+\.(svg|png|jpg|jpeg|webp)$/.test(value) }
    catch { return false }
  })), caption: z.string().check(z.trim(), z.minLength(1), z.maxLength(2000)),
})
const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
export function formatUTCDate(value: string) {
  // Runtime input schema requires UTC ISO dates; no locale/time-zone conversion needed.
  const match = /^(\d{4})-(\d{2})-(\d{2})T/.exec(value)
  return match && months[Number(match[2]) - 1] ? `${months[Number(match[2]) - 1]} ${Number(match[3])}, ${match[1]}` : 'Date unavailable'
}
// HW1 semantic post/time/pressed-state pattern, adapted to the exact HW4 contract.
export function EvidencePostCard({ post }: PostCardProps) {
  const [verified, setVerified] = useState(false)
  const [failed, setFailed] = useState(false)
  const id = useId()
  return <article className="post-card" aria-labelledby={`${id}-user`}>
    <header className="post-header"><span className="avatar" aria-hidden="true">{post.username.slice(0, 1)}</span><div><h3 id={`${id}-user`}>{post.username}</h3><time dateTime={post.createdAt}>{formatUTCDate(post.createdAt)} UTC</time></div><span className="tag">Community</span></header>
    {failed ? <p className="media-placeholder" role="status">Media preview unavailable.</p> : <img className="post-media" src={post.mediaUrl} alt={post.caption} loading="lazy" width="960" height="600" onError={() => setFailed(true)} />}
    <div className="post-body"><p>{post.caption}</p><button type="button" aria-pressed={verified} aria-describedby={`${id}-notice`} onClick={() => setVerified((value) => !value)}>{verified ? 'Evidence Verified' : 'Verify Evidence'}</button><p className="hint" id={`${id}-notice`}>Personal UI mark only. This does not authenticate the evidence.</p></div>
  </article>
}

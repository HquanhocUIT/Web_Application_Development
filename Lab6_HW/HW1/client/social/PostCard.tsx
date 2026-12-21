import { useState } from 'react'
import type { Post } from '../../shared/contracts.js'
import { useAuth } from '../auth/AuthProvider.js'
import { Media } from '../upload/UploadView.js'
import type { DemoPost } from './contracts.js'
import { Icon } from './Icon.js'

export type CardPost = { source: 'demo'; value: DemoPost } | { source: 'community'; value: Post }
export function PostCard({ post, saved, onSave }: { post: CardPost; saved: boolean; onSave(): void }) {
  const { user } = useAuth()
  const [liked, setLiked] = useState(false)
  const [descriptionOpen, setDescriptionOpen] = useState(false)
  const value = post.value
  const demo = post.source === 'demo' ? post.value : null
  const community = post.source === 'community' ? post.value : null
  const name = demo?.author.name ?? (community?.authorUid === user?.uid ? user?.displayName || 'You' : 'Community member')
  const description = demo?.description ?? community?.altText ?? ''
  return <article className="post-card social-post" aria-label={`${post.source === 'demo' ? 'Fictional demo post' : 'Published post'}: ${value.caption}`}>
    <header className="post-header"><div className="post-author"><span className={`avatar avatar--${demo?.author.tone ?? 'sage'}`} aria-hidden="true">{demo?.author.initials ?? 'CM'}</span><div><strong>{name}</strong><span>{demo?.author.role ?? 'Community contributor'}</span></div></div><span className="badge">{demo ? 'Fictional demo' : 'Community'}</span></header>
    <p className="post-caption">{value.caption}</p>
    <figure className="post-media"><Media source={demo?.media ?? community?.mediaUrl ?? ''} contentType={community?.contentType ?? 'image/svg+xml'} description={description} />
      <figcaption><button type="button" className="text-button" aria-expanded={descriptionOpen} aria-controls={`${post.source}-${value._id}-description`} onClick={() => setDescriptionOpen((current) => !current)}>Media description</button><p id={`${post.source}-${value._id}-description`} hidden={!descriptionOpen}>{description}</p></figcaption>
    </figure>
    <div className="post-actions"><button type="button" className="action-button" aria-label={`Like post by ${name}`} aria-pressed={liked} onClick={() => setLiked((current) => !current)}><Icon name="heart" />Like</button><button type="button" className="action-button" aria-label={`Save post by ${name}`} aria-pressed={saved} onClick={onSave}><Icon name="bookmark" />Save</button><time dateTime={value.createdAt}>{new Date(value.createdAt).toLocaleDateString('en', { month: 'short', day: 'numeric', year: 'numeric' })}</time></div>
  </article>
}

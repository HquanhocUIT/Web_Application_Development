import { useEffect, useId, useMemo, useState, type FormEvent } from 'react'
import { useAuth } from '../auth/AuthProvider.js'
import { DraftCard } from '../upload/UploadView.js'
import type { UploadController, UploadSnapshot } from '../upload/controller.js'
import { demoPosts } from './demo.js'
import { feedControlsSchema, feedModeSchema, filterDemoPosts, topicSchema, type FeedMode } from './contracts.js'
import { createFeedApi, mergeFeedPosts, type FeedApi } from './feed-api.js'
import { useCommunityFeed } from './useCommunityFeed.js'
import { PostCard, type CardPost } from './PostCard.js'
import { Icon } from './Icon.js'

export const emptyUploads: UploadSnapshot = { drafts: [], posts: [] }
export function Newsfeed({ mode, setMode, snapshot = emptyUploads, controller, api: suppliedApi, publication = 0 }: {
  mode: FeedMode; setMode(mode: FeedMode): void; snapshot?: UploadSnapshot; controller?: UploadController | null; api?: FeedApi; publication?: number
}) {
  const id = useId()
  const { user } = useAuth()
  const [topic, setTopic] = useState<'all' | 'arena' | 'community' | 'creativity'>('all')
  const [savedOnly, setSavedOnly] = useState(false)
  const [saved, setSaved] = useState(new Set<string>())
  const [searchDraft, setSearchDraft] = useState('')
  const [search, setSearch] = useState('')
  const [error, setError] = useState('')
  useEffect(() => { setTopic('all'); setSavedOnly(false); setSearch(''); setSearchDraft(''); setError('') }, [mode, publication])
  const api = useMemo(() => { try { return suppliedApi ?? createFeedApi(import.meta.env.VITE_API_BASE_URL ?? '') } catch { return null } }, [suppliedApi])
  const feed = useCommunityFeed(api, mode === 'community', controller?.receive, controller?.clearPublished)
  const controls = feedControlsSchema.parse({ mode, topic, savedOnly, search })
  const community = mergeFeedPosts(feed.items, snapshot.posts)
  const visible: CardPost[] = mode === 'demo'
    ? filterDemoPosts(demoPosts, controls, saved).map((value) => ({ source: 'demo', value }))
    : community.filter((post) => (!savedOnly || saved.has(post._id)) && `${post.caption} ${post.authorUid === user?.uid ? user.displayName ?? '' : 'Community member'}`.toLowerCase().includes(search.toLowerCase())).map((value) => ({ source: 'community', value }))
  const pending = snapshot.drafts.filter((draft) => !['failed', 'cancelled'].includes(draft.status) && !community.some((post) => post.clientMutationId === draft.clientMutationId && post.authorUid === user?.uid))
  function source(raw: unknown) { const parsed = feedModeSchema.safeParse(raw); if (parsed.success) { setMode(parsed.data); setTopic('all'); setSavedOnly(false); setSearch(''); setSearchDraft(''); setError('') } }
  function submitSearch(event: FormEvent) {
    event.preventDefault()
    const parsed = feedControlsSchema.safeParse({ mode, topic, savedOnly, search: searchDraft })
    if (!parsed.success) { setError('Keep your search to 100 characters or fewer.'); return }
    setError(''); setSearch(parsed.data.search)
  }
  return <section id="newsfeed" className="newsfeed" aria-labelledby={`${id}-heading`}>
    <div className="section-heading"><div><p className="eyebrow">From the community</p><h2 id={`${id}-heading`}>Newsfeed</h2></div>{mode === 'community' && <button type="button" className="secondary" onClick={feed.refresh} disabled={feed.status === 'loading'}><Icon name="refresh" />Refresh feed</button>}</div>
    <div className="feed-sources" role="group" aria-label="Feed source"><button type="button" aria-pressed={mode === 'demo'} onClick={() => source('demo')}>Demo feed</button><button type="button" aria-pressed={mode === 'community'} onClick={() => source('community')}>Community feed</button></div>
    <p className="source-notice">{mode === 'demo' ? 'These posts and people are fictional. New uploads are published to the separate community feed.' : 'Posts loaded from the community API. Changes are checked automatically; Refresh feed starts a fresh snapshot.'}</p>
    {mode === 'community' && <p className="fiction-note" role="status">{feed.realtime === 'connected' ? 'Live updates connected.' : feed.realtime === 'connecting' ? 'Connecting live updates. Changes are also checked periodically.' : 'Live connection unavailable. Changes are checked periodically.'}</p>}
    <form className="feed-search" onSubmit={submitSearch} noValidate><label htmlFor={`${id}-search`} className="sr-only">Search posts</label><input id={`${id}-search`} type="search" placeholder="Search posts or people" maxLength={100} value={searchDraft} onChange={(event) => setSearchDraft(event.target.value)} aria-invalid={Boolean(error)} aria-describedby={error ? `${id}-error` : undefined} /><button type="submit" className="secondary" aria-label="Search posts"><Icon name="search" /></button></form>
    {error && <p id={`${id}-error`} role="alert">{error}</p>}
    <div className="feed-filters" role="group" aria-label="Filter posts">
      {mode === 'demo' && (['all', 'arena', 'community', 'creativity'] as const).map((value) => <button type="button" key={value} aria-pressed={topic === value && !savedOnly} onClick={() => { const next = topicSchema.parse(value); setTopic(next); setSavedOnly(false) }}>{value === 'all' ? 'All posts' : value.charAt(0).toUpperCase() + value.slice(1)}</button>)}
      <button type="button" aria-pressed={savedOnly} onClick={() => setSavedOnly((value) => !value)}><Icon name="bookmark" size={16} />Saved</button>
    </div>
    <p className="sr-only" role="status">{visible.length} {visible.length === 1 ? 'post' : 'posts'} in the {mode} feed.</p>
    {mode === 'community' && feed.status === 'loading' && <p role="status" className="empty-state">Loading community posts…</p>}
    {mode === 'community' && feed.error && <div role="alert" className="feed-error"><p>{feed.error}</p><button type="button" className="secondary" onClick={feed.refresh}>Try again</button></div>}
    {mode === 'demo' && pending.length > 0 && <p role="status">Your uploads continue in the community feed.</p>}
    {mode === 'community' && controller && pending.map((draft) => <DraftCard key={draft._id} draft={draft} controller={controller} failed={false} />)}
    {visible.map((post) => <PostCard key={post.value._id} post={post} saved={saved.has(post.value._id)} onSave={() => setSaved((current) => { const next = new Set(current); if (next.has(post.value._id)) next.delete(post.value._id); else next.add(post.value._id); return next })} />)}
    {visible.length === 0 && (mode === 'demo' || feed.status === 'ready') && pending.length === 0 && <p className="empty-state">{search || savedOnly || topic !== 'all' ? 'No posts match these filters. Try another search or category.' : 'No community posts yet. Be the first to share something.'}</p>}
    {mode === 'community' && feed.cursor && <button type="button" className="load-more secondary" disabled={feed.status === 'more' || feed.status === 'loading'} onClick={() => { void feed.loadMore() }}>{feed.status === 'more' ? 'Loading more…' : 'Load more posts'}</button>}
    <p className="fiction-note">Like and Save are local to this view. They do not change server counts.</p>
  </section>
}

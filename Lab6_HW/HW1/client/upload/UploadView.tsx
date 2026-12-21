import { useEffect, useId, useRef, useState, useSyncExternalStore, type FormEvent, type ReactNode } from 'react'
import { composerSchema, mediaFileSchema, type Post } from '../../shared/contracts.js'
import type { UploadController, UploadDraft, UploadSnapshot } from './controller.js'

export function Media({ source, contentType, description }: { source: string; contentType: string; description: string }) {
  return contentType === 'video/mp4'
    ? <video controls preload="metadata" src={source} aria-label={description} />
    : <img src={source} alt={description} width={960} height={600} />
}
function PublishedCard({ post }: { post: Post }) {
  return <article className="post-card" aria-label={`Published post: ${post.caption}`}>
    <div className="card-meta"><span className="badge">Published</span><time dateTime={post.createdAt}>{new Date(post.createdAt).toLocaleString()}</time></div>
    <p className="post-caption">{post.caption}</p>
    <figure><Media source={post.mediaUrl} contentType={post.contentType} description={post.altText} /><figcaption>{post.altText}</figcaption></figure>
  </article>
}
const statusText = { signing: 'Requesting upload permission…', uploading: 'Uploading media…', saving: 'Media uploaded. Publishing post…', failed: 'Upload could not complete.', cancelled: 'Upload cancelled.' }

export function DraftCard({ draft, controller, failed }: { draft: UploadDraft; controller: UploadController; failed: boolean }) {
  return <article className={`post-card ${failed ? 'failed-card' : 'pending-card'}`} aria-label={`${failed ? 'Retryable draft' : 'Pending post'}: ${draft.fileName}`}>
    <div className="card-meta"><span className="badge">{failed ? 'Not confirmed' : 'Pending'}</span><span>{draft.fileName}</span></div>
    <p className="post-caption">{draft.caption}</p>
    <figure><Media source={draft.previewUrl} contentType={draft.contentType} description={draft.altText} /></figure>
    <p role="status">{statusText[draft.status]}</p>
    {draft.status === 'uploading' && <div className="upload-progress">
      <progress max={100} value={draft.progress?.percent ?? undefined} aria-label={`Upload progress for ${draft.fileName}`} />
      <span>{draft.progress?.percent === null || !draft.progress ? 'Transferring media…' : `${draft.progress.percent}% transferred`}</span>
    </div>}
    {failed ? <>
      <p role="alert">{draft.error}</p>
      {draft.saveMayHaveSucceeded && <p>The post may already be saved. Retry checks the same post; uploading again could create another.</p>}
      <div className="button-row">
        <button type="button" onClick={() => controller.retry(draft.clientMutationId)}>Retry upload</button>
        <button type="button" className="secondary" onClick={() => controller.discard(draft.clientMutationId)}>Discard draft</button>
      </div>
    </> : <button type="button" className="secondary" onClick={() => controller.cancel(draft.clientMutationId)}>Cancel upload</button>}
  </article>
}

export function UploadView({ controller, onSubmitted, renderFeed }: { controller: UploadController; onSubmitted?: () => void; renderFeed?: (snapshot: UploadSnapshot) => ReactNode }) {
  const snapshot = useSyncExternalStore(controller.subscribe, controller.getSnapshot)
  const id = useId()
  const input = useRef<HTMLInputElement>(null)
  const captionInput = useRef<HTMLTextAreaElement>(null)
  const descriptionInput = useRef<HTMLTextAreaElement>(null)
  const [file, setFile] = useState<File | null>(null)
  const [caption, setCaption] = useState('')
  const [altText, setAltText] = useState('')
  const [error, setError] = useState('')
  const [fields, setFields] = useState<{ file?: string; caption?: string; altText?: string }>({})
  const [preview, setPreview] = useState<string | null>(null)
  useEffect(() => {
    if (!file || !mediaFileSchema.safeParse(file).success || typeof URL.createObjectURL !== 'function') { setPreview(null); return }
    const url = URL.createObjectURL(file)
    setPreview(url)
    return () => URL.revokeObjectURL(url)
  }, [file])
  function submit(event: FormEvent) {
    event.preventDefault()
    const media = mediaFileSchema.safeParse(file)
    const text = composerSchema.safeParse({ caption, altText })
    if (!media.success || !text.success) {
      const next = {
        file: media.success ? undefined : 'Select a JPEG, PNG, WebP or MP4 file between 1 byte and 10 MiB.',
        caption: !text.success && text.error.issues.some((issue) => issue.path[0] === 'caption') ? 'Enter a caption of 1–5000 characters.' : undefined,
        altText: !text.success && text.error.issues.some((issue) => issue.path[0] === 'altText') ? 'Describe the media in 1–1000 characters.' : undefined,
      }
      setFields(next); setError('Check the highlighted fields before sharing.')
      if (next.file) input.current?.focus()
      else if (next.caption) captionInput.current?.focus()
      else descriptionInput.current?.focus()
      return
    }
    try {
      controller.submit(media.data, text.data)
      onSubmitted?.()
      setFile(null); setCaption(''); setAltText(''); setFields({}); setError('')
      if (input.current) input.current.value = ''
    } catch { setError('The draft could not start. Finish or discard an existing draft, then try again.') }
  }
  const pending = snapshot.drafts.filter((draft) => !['failed', 'cancelled'].includes(draft.status))
  const failed = snapshot.drafts.filter((draft) => ['failed', 'cancelled'].includes(draft.status))
  return <div className="media-workspace">
    <section id="create-post" className="composer" aria-labelledby={`${id}-heading`}>
      <p className="eyebrow">Add your perspective</p>
      <h2 id={`${id}-heading`}>Share media</h2>
      <p className="field-help">New uploads go to the community feed, separate from the fictional demo.</p>
      <form onSubmit={submit} noValidate>
        <label htmlFor={`${id}-file`}>Media file</label>
        <input ref={input} id={`${id}-file`} type="file" accept="image/jpeg,image/png,image/webp,video/mp4" required
          onChange={(event) => setFile(event.target.files?.[0] ?? null)} aria-invalid={Boolean(fields.file)}
          aria-describedby={`${id}-file-help${fields.file ? ` ${id}-file-error` : ''}`} />
        <p id={`${id}-file-help`} className="field-help">JPEG, PNG, WebP or MP4 · Up to 10 MiB</p>
        {fields.file && <p id={`${id}-file-error`} className="field-error">{fields.file}</p>}
        {preview && file && <figure className="selected-preview"><Media source={preview} contentType={file.type} description={altText.trim() || 'Selected media preview'} /><figcaption>{file.name}</figcaption><button type="button" className="secondary" onClick={() => { setFile(null); if (input.current) input.current.value = '' }}>Remove selected media</button></figure>}
        <label htmlFor={`${id}-caption`}>Caption</label>
        <textarea ref={captionInput} id={`${id}-caption`} value={caption} onChange={(event) => setCaption(event.target.value)} rows={3} maxLength={5000} required
          aria-invalid={Boolean(fields.caption)} aria-describedby={fields.caption ? `${id}-caption-error` : undefined} />
        {fields.caption && <p id={`${id}-caption-error`} className="field-error">{fields.caption}</p>}
        <label htmlFor={`${id}-description`}>Media description</label>
        <textarea ref={descriptionInput} id={`${id}-description`} value={altText} onChange={(event) => setAltText(event.target.value)} rows={2} maxLength={1000} required
          aria-invalid={Boolean(fields.altText)} aria-describedby={`${id}-description-help${fields.altText ? ` ${id}-description-error` : ''}`} />
        <p id={`${id}-description-help`} className="field-help">Describe the image or video, including meaningful speech and sound.</p>
        {fields.altText && <p id={`${id}-description-error`} className="field-error">{fields.altText}</p>}
        {error && <p role="alert" className="field-error">{error}</p>}
        <button type="submit">Share media</button>
      </form>
    </section>
    {renderFeed ? renderFeed(snapshot) : <section className="upload-feed" aria-labelledby={`${id}-feed`}>
      <div className="section-heading"><h2 id={`${id}-feed`}>Upload feed</h2><span>Posts from this session</span></div>
      {pending.length === 0 && snapshot.posts.length === 0 && <p className="empty-state">Posts you publish here will appear below.</p>}
      {pending.map((draft) => <DraftCard key={draft._id} draft={draft} controller={controller} failed={false} />)}
      {snapshot.posts.map((post) => <PublishedCard key={post._id} post={post} />)}
    </section>}
    {failed.length > 0 && <section aria-labelledby={`${id}-retry`}>
      <h2 id={`${id}-retry`}>Drafts to retry</h2>
      <p>Retries keep the original file and text. To change them, discard the draft and start again.</p>
      {failed.map((draft) => <DraftCard key={draft._id} draft={draft} controller={controller} failed />)}
    </section>}
  </div>
}

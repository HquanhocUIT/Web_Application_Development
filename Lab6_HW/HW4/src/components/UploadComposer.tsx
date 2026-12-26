import { useEffect, useRef, useState, type FormEvent } from 'react'
import type { User } from 'firebase/auth'
import * as z from 'zod/mini'
import { fileSchema, uploadEvidence, type UploadProgress } from '../upload/direct.js'
import type { Post } from './EvidencePostCard.js'

export function UploadComposer({ user, onPost }: { user: User | null; onPost(post: Post): void }) {
  const [file, setFile] = useState<File | null>(null), [caption, setCaption] = useState(''), [preview, setPreview] = useState('')
  const [error, setError] = useState(''), [busy, setBusy] = useState(false), [progress, setProgress] = useState<UploadProgress | null>(null)
  const [done, setDone] = useState(false), controller = useRef<AbortController | null>(null), alive = useRef(true)
  const input = useRef<HTMLInputElement>(null), captionInput = useRef<HTMLTextAreaElement>(null)
  // Adapted HW1 UploadView object-URL lifetime and native file preview.
  useEffect(() => { alive.current = true; return () => { alive.current = false; controller.current?.abort() } }, [])
  useEffect(() => {
    if (!file || !fileSchema.safeParse(file).success) { setPreview(''); return }
    const url = URL.createObjectURL(file); setPreview(url)
    return () => URL.revokeObjectURL(url)
  }, [file])
  async function submit(event: FormEvent) {
    event.preventDefault(); if (controller.current) return
    const media = fileSchema.safeParse(file), text = z.string().check(z.trim(), z.minLength(1), z.maxLength(2000)).safeParse(caption)
    setDone(false)
    if (!media.success || !text.success) { setError('Choose a JPEG, PNG or WebP up to 10 MiB and a caption of 1–2000 characters.'); (!media.success ? input.current : captionInput.current)?.focus(); return }
    if (!user) { setError('Sign in with Firebase before uploading.'); return }
    const abort = new AbortController(); controller.current = abort; setBusy(true); setError(''); setProgress(null)
    const id = crypto.randomUUID()
    try {
      const mediaUrl = await uploadEvidence(media.data, { getToken: () => user.getIdToken(), signal: abort.signal, onProgress: setProgress })
      if (!alive.current) return
      onPost({ _id: id, username: user.displayName?.trim().slice(0, 80) || 'Signed-in contributor', caption: text.data, createdAt: new Date().toISOString(), mediaUrl })
      setDone(true); setFile(null); setCaption(''); if (input.current) input.current.value = ''
    } catch (failure) { if (alive.current) setError(failure instanceof Error ? failure.message : 'Upload failed. Retry.') }
    finally { controller.current = null; if (alive.current) setBusy(false) }
  }
  return <section id="share" className="panel" aria-labelledby="share-title"><p className="eyebrow">Add context, with care</p><h2 id="share-title">Share a perspective</h2><p className="hint">JPEG, PNG or WebP · up to 10 MiB. Uploaded posts stay in this tab; there is no post database.</p>
    <form onSubmit={submit} noValidate><label htmlFor="media-file">Media file</label><input ref={input} id="media-file" type="file" accept="image/jpeg,image/png,image/webp" disabled={busy} onChange={(event) => { setFile(event.target.files?.[0] ?? null); setDone(false) }} />
      <label htmlFor="caption">Caption and image description</label><textarea ref={captionInput} id="caption" maxLength={2000} rows={3} value={caption} disabled={busy} onChange={(event) => setCaption(event.target.value)} aria-describedby="caption-help" /><p className="hint" id="caption-help">Describe what the image shows. This becomes the image alt text.</p>
      {preview && <img className="upload-preview" src={preview} alt="Selected media preview" width="400" height="260" />}
      {busy && <div className="pending-post" aria-busy="true"><strong>Pending upload</strong><p role="status">{progress?.percent === null || !progress ? 'Waiting for upload progress…' : `${progress.percent}% transferred; awaiting storage confirmation.`}</p><progress aria-label="Media upload progress" max={100} {...(progress?.percent === null || !progress ? {} : { value: progress.percent })} /><button type="button" onClick={() => controller.current?.abort()}>Cancel upload</button></div>}
      {error && <p role="alert">{error}</p>}{done && <p role="status">Upload complete. Added to this tab’s feed.</p>}
      <button type="submit" disabled={busy}>{error ? 'Retry upload' : 'Upload media'}</button>
    </form>
  </section>
}

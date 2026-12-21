import { composerSchema, createPostSchema, mediaFileSchema, postSchema, uuidSchema, type Post } from '../../shared/contracts.js'
import { SessionError } from '../auth/adapter.js'
import type { UploadApi } from './api.js'
import type { UploadProgress } from './direct.js'
import { UploadFailure } from './errors.js'

export type DraftStatus = 'signing' | 'uploading' | 'saving' | 'failed' | 'cancelled'
export interface UploadDraft {
  _id: string
  clientMutationId: string
  caption: string
  altText: string
  fileName: string
  contentType: string
  previewUrl: string
  status: DraftStatus
  progress: UploadProgress | null
  error: string
  saveMayHaveSucceeded: boolean
}
export interface UploadSnapshot { drafts: readonly UploadDraft[]; posts: readonly Post[] }
export interface Transfer {
  (file: File, signal: AbortSignal, onProgress: (progress: UploadProgress) => void, onStart: () => void): Promise<string>
}
export interface UploadController {
  subscribe(listener: () => void): () => void
  getSnapshot(): UploadSnapshot
  submit(file: File, text: { caption: string; altText: string }): string
  retry(id: string): void
  cancel(id: string): void
  discard(id: string): void
  receive(posts: readonly Post[]): void
  clearPublished(): void
  dispose(): void
}
interface Job { view: UploadDraft; file: File; uploadId: string | null; generation: number; abort: AbortController | null }

export function createUploadController({ uid, api, transfer, previews = URL, newId = () => crypto.randomUUID() }: {
  uid: string
  api: Pick<UploadApi, 'save'>
  transfer: Transfer
  previews?: Pick<typeof URL, 'createObjectURL' | 'revokeObjectURL'>
  newId?: () => string
}): UploadController {
  const jobs = new Map<string, Job>()
  const posts = new Map<string, Post>()
  const listeners = new Set<() => void>()
  let snapshot: UploadSnapshot = { drafts: [], posts: [] }
  let disposed = false
  function notify() {
    snapshot = {
      drafts: [...jobs.values()].map((job) => ({ ...job.view })),
      posts: [...posts.values()].sort((left, right) => right.createdAt.localeCompare(left.createdAt) || right._id.localeCompare(left._id)),
    }
    for (const listener of listeners) listener()
  }
  function remove(job: Job) {
    job.generation++
    job.abort?.abort()
    previews.revokeObjectURL(job.view.previewUrl)
    jobs.delete(job.view.clientMutationId)
  }
  function receive(incoming: readonly Post[]) {
    if (disposed) return
    for (const raw of incoming) {
      const post = postSchema.parse(raw)
      const prior = posts.get(post._id)
      if (!prior || post.revision >= prior.revision) posts.set(post._id, post)
      const job = jobs.get(post.clientMutationId)
      if (job && post.authorUid === uid) remove(job)
    }
    notify()
  }
  async function run(job: Job) {
    const generation = ++job.generation
    const abort = new AbortController()
    job.abort = abort
    const current = () => !disposed && jobs.get(job.view.clientMutationId) === job && job.generation === generation
    job.view = { ...job.view, status: job.uploadId ? 'saving' : 'signing', error: '', progress: null }
    notify()
    try {
      if (!job.uploadId) {
        const uploadId = await transfer(job.file, abort.signal, (progress) => {
          if (current()) { job.view = { ...job.view, progress }; notify() }
        }, () => {
          if (current()) { job.view = { ...job.view, status: 'uploading' }; notify() }
        })
        if (!current()) return
        job.uploadId = uuidSchema.parse(uploadId)
      }
      if (!current()) return
      job.view = { ...job.view, status: 'saving', saveMayHaveSucceeded: true }
      notify()
      const result = await api.save(createPostSchema.parse({
        uploadId: job.uploadId, clientMutationId: job.view.clientMutationId, caption: job.view.caption, altText: job.view.altText,
      }), abort.signal)
      if (current()) receive([result.post])
    } catch (error) {
      if (!current()) return
      const message = error instanceof UploadFailure || error instanceof SessionError ? error.message : 'The upload could not be completed. Retry this draft to check the result safely.'
      job.view = { ...job.view, status: 'failed', error: message }
      notify()
    } finally {
      if (current()) job.abort = null
    }
  }
  return {
    subscribe(listener) { listeners.add(listener); return () => { listeners.delete(listener) } },
    getSnapshot: () => snapshot,
    submit(file, text) {
      if (disposed) throw new SessionError()
      mediaFileSchema.parse(file)
      const input = composerSchema.parse(text)
      if (jobs.size >= 5) throw new Error('Finish or discard a draft before adding another.')
      const id = uuidSchema.parse(newId())
      const job: Job = {
        file, uploadId: null, generation: 0, abort: null,
        view: {
          _id: `pending:${id}`, clientMutationId: id, ...input, fileName: file.name, contentType: file.type,
          previewUrl: previews.createObjectURL(file), status: 'signing', progress: null, error: '', saveMayHaveSucceeded: false,
        },
      }
      jobs.set(id, job)
      void run(job)
      return id
    },
    retry(id) {
      const job = jobs.get(id)
      if (!disposed && job && ['failed', 'cancelled'].includes(job.view.status)) void run(job)
    },
    cancel(id) {
      const job = jobs.get(id)
      if (!job || disposed || ['failed', 'cancelled'].includes(job.view.status)) return
      job.generation++
      job.abort?.abort()
      job.abort = null
      job.view = { ...job.view, status: 'cancelled', error: job.view.saveMayHaveSucceeded ? 'Save interrupted; the post may already be published. Retry this draft to check it.' : 'Upload cancelled. You can retry this draft.' }
      notify()
    },
    discard(id) { const job = jobs.get(id); if (job && !disposed) { remove(job); notify() } },
    receive,
    clearPublished() { if (!disposed) { posts.clear(); notify() } },
    dispose() {
      if (disposed) return
      disposed = true
      for (const job of [...jobs.values()]) remove(job)
      posts.clear()
      notify()
      listeners.clear()
    },
  }
}

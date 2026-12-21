import type { UploadController, UploadDraft } from './controller.js'
import { Media } from './Media.js'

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

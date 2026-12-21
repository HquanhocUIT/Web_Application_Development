import { useEffect, useState, type ReactNode } from 'react'
import { createUploadApi, type GetToken } from './api.js'
import { createUploadController, type UploadController, type UploadSnapshot } from './controller.js'
import { signAndUpload, storageOrigins } from './direct.js'
import { UploadView } from './UploadView.js'

type FeedRenderer = (snapshot: UploadSnapshot, controller: UploadController | null) => ReactNode
const empty: UploadSnapshot = { drafts: [], posts: [] }
export interface WorkspaceProps { onSubmitted?: () => void; renderFeed?: FeedRenderer }
export default function SignedInUploads({ uid, getToken, onSubmitted, renderFeed }: { uid: string; getToken: GetToken } & WorkspaceProps) {
  const [setup, setSetup] = useState<{ controller: UploadController | null; error: boolean }>({ controller: null, error: false })
  useEffect(() => {
    let controller: UploadController | undefined
    try {
      const origins = storageOrigins(import.meta.env.VITE_MEDIA_UPLOAD_ORIGINS ?? '')
      if (!origins.length) throw new Error('No storage origins configured')
      const api = createUploadApi({ uid, getToken, baseUrl: import.meta.env.VITE_API_BASE_URL ?? '' })
      controller = createUploadController({ uid, api, transfer: (file, signal, onProgress, onStart) => signAndUpload(api, file, { signal, origins, onProgress, onStart }) })
      setSetup({ controller, error: false })
    } catch { setSetup({ controller: null, error: true }) }
    return () => controller?.dispose()
  }, [uid, getToken])
  if (setup.error) return <div className="media-workspace"><section id="create-post" className="composer"><h2>Share media</h2><p role="status">Media uploading is unavailable in this environment.</p></section>{renderFeed?.(empty, null)}</div>
  if (!setup.controller) return <div className="media-workspace"><p role="status">Preparing your uploads…</p>{renderFeed?.(empty, null)}</div>
  return <UploadView controller={setup.controller} onSubmitted={onSubmitted} renderFeed={renderFeed ? (snapshot) => renderFeed(snapshot, setup.controller) : undefined} />
}

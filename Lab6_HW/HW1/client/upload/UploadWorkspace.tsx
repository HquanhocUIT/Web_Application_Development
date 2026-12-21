import { useEffect, useState, type ReactNode } from 'react'
import { useAuth } from '../auth/AuthProvider.js'
import { createUploadApi, type GetToken } from './api.js'
import { createUploadController, type UploadController, type UploadSnapshot } from './controller.js'
import { signAndUpload, storageOrigins } from './direct.js'
import { UploadView } from './UploadView.js'

type FeedRenderer = (snapshot: UploadSnapshot, controller: UploadController | null) => ReactNode
const empty: UploadSnapshot = { drafts: [], posts: [] }
interface WorkspaceProps { onSubmitted?: () => void; renderFeed?: FeedRenderer }
function SignedInUploads({ uid, getToken, onSubmitted, renderFeed }: { uid: string; getToken: GetToken } & WorkspaceProps) {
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

export function UploadWorkspace(props: WorkspaceProps = {}) {
  const auth = useAuth()
  return auth.user
    ? <SignedInUploads key={auth.user.uid} uid={auth.user.uid} getToken={auth.getToken} {...props} />
    : <div className="media-workspace"><section id="create-post" className="composer"><div className="composer-prompt"><span className="avatar avatar--sage" aria-hidden="true">+</span><div><h2>Share a little of your world</h2><p>Sign in before uploading media. Your files stay on your device until you share them.</p></div></div><a className="create-link" href="#session">Sign in to create a post</a></section>{props.renderFeed?.(empty, null)}</div>
}

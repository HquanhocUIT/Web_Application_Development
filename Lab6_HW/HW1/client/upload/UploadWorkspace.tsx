import { lazy, Suspense } from 'react'
import { useAuth } from '../auth/AuthProvider.js'
import type { UploadSnapshot } from './controller.js'
import type { WorkspaceProps } from './SignedInUploads.js'

const SignedInUploads = lazy(() => import('./SignedInUploads.js'))
const empty: UploadSnapshot = { drafts: [], posts: [] }

export function UploadWorkspace(props: WorkspaceProps = {}) {
  const auth = useAuth()
  return auth.user
    ? <Suspense fallback={<p role="status">Loading media tools...</p>}><SignedInUploads key={auth.user.uid} uid={auth.user.uid} getToken={auth.getToken} {...props} /></Suspense>
    : <div className="media-workspace"><section id="create-post" className="composer"><div className="composer-prompt"><span className="avatar avatar--sage" aria-hidden="true">+</span><div><h2>Share a little of your world</h2><p>Sign in before uploading media. Your files stay on your device until you share them.</p></div></div><a className="create-link" href="#session">Sign in to create a post</a></section>{props.renderFeed?.(empty, null)}</div>
}

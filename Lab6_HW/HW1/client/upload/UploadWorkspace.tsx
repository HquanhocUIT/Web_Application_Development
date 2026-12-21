import { useEffect, useState } from 'react'
import { useAuth } from '../auth/AuthProvider.js'
import { createUploadApi, type GetToken } from './api.js'
import { createUploadController, type UploadController } from './controller.js'
import { signAndUpload, storageOrigins } from './direct.js'
import { UploadView } from './UploadView.js'

function SignedInUploads({ uid, getToken }: { uid: string; getToken: GetToken }) {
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
  if (setup.error) return <section id="create-post" className="composer"><h2>Share media</h2><p role="status">Media uploading is unavailable in this environment.</p></section>
  if (!setup.controller) return <p role="status">Preparing your uploads…</p>
  return <UploadView controller={setup.controller} />
}

export function UploadWorkspace() {
  const auth = useAuth()
  return auth.user
    ? <SignedInUploads key={auth.user.uid} uid={auth.user.uid} getToken={auth.getToken} />
    : <section id="create-post" className="composer"><h2>Share media</h2><p>Sign in before uploading media. Your files stay on your device until you share them.</p></section>
}

import { AuthPanel } from './auth/AuthPanel.js'
import { UploadWorkspace } from './upload/UploadWorkspace.js'

export function App() {
  return (
    <main className="app-shell">
      <header className="masthead">
        <p className="eyebrow">Community media</p>
        <h1>#JusticeForHimassTanVuu</h1>
        <p>Share media with context. Follow the upload, then see your post take its place.</p>
      </header>
      <div className="workspace-layout">
        <aside>
          <AuthPanel />
          <section className="posting-guide" aria-labelledby="posting-guide-heading">
            <h2 id="posting-guide-heading">Before you post</h2>
            <p>Share media you have permission to use. Add context and a useful description so others can understand it.</p>
            <p>You can cancel an upload or retry a draft without starting over.</p>
          </section>
        </aside>
        <UploadWorkspace />
      </div>
    </main>
  )
}

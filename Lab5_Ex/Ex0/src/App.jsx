import { useState } from 'react'
import EvidenceGrid from './components/EvidenceGrid.jsx'
import TabNavigation from './components/TabNavigation.jsx'
import ThemeToggle from './components/ThemeToggle.jsx'
import { useAppState } from './context/AppProvider.jsx'
import { SAMPLE_CLIPS } from './data/sampleClips.js'

function App() {
  const { activeTab } = useAppState()
  const [clips, setClips] = useState([])
  const visibleClips = activeTab === 'saved' ? clips.filter((clip) => clip.isSaved) : clips

  return (
    <main className="app-shell">
      <header className="app-header">
        <div>
          <p className="eyebrow">Web Application Development · Lab 5</p>
          <h1>Evidence Library</h1>
          <p className="intro">A focused workspace for visual research and inspiration.</p>
        </div>
        <ThemeToggle />
      </header>

      <section className="evidence-section" aria-labelledby="evidence-heading">
        <div className="section-heading">
          <div>
            <p className="section-kicker">Your collection</p>
            <h2 id="evidence-heading">Explore evidence</h2>
          </div>
          <span className="view-label">{activeTab === 'reels' ? 'Reels' : 'Saved'}</span>
        </div>
        <TabNavigation />
        {clips.length === 0 ? (
          <div className="empty-state">
            <p>Your library is ready for its first collection.</p>
            <button className="load-samples-button" type="button" onClick={() => setClips(SAMPLE_CLIPS)}>
              Load sample clips
            </button>
          </div>
        ) : (
          <EvidenceGrid key={activeTab} clips={visibleClips} pageSize={6} />
        )}
      </section>
    </main>
  )
}

export default App

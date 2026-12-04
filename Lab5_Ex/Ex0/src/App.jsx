import TabNavigation from './components/TabNavigation.jsx'
import ThemeToggle from './components/ThemeToggle.jsx'
import { useAppState } from './context/AppProvider.jsx'

function App() {
  const { activeTab } = useAppState()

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
        <p className="empty-state">Evidence cards will appear here.</p>
      </section>
    </main>
  )
}

export default App

import { useCallback, useEffect, useState } from 'react'
import { fetchReels, sendEndorsement } from './api/reels.js'
import ReelCard from './components/ReelCard.jsx'

function App() {
  const [reels, setReels] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [pendingReelId, setPendingReelId] = useState('')
  const [endorseError, setEndorseError] = useState('')

  const loadReels = useCallback(async (signal) => {
    setIsLoading(true)
    setLoadError('')

    try {
      setReels(await fetchReels(fetch, signal))
    } catch (error) {
      if (error.name !== 'AbortError') {
        setLoadError('Reels could not be loaded. Check the API connection and try again.')
      }
    } finally {
      if (!signal?.aborted) {
        setIsLoading(false)
      }
    }
  }, [])

  useEffect(() => {
    const controller = new AbortController()
    loadReels(controller.signal)
    return () => controller.abort()
  }, [loadReels])

  async function endorseReel(reel) {
    const reelId = reel._id
    if (!reelId || pendingReelId) {
      return
    }

    setPendingReelId(reelId)
    setEndorseError('')

    try {
      const updatedReel = await sendEndorsement(reelId)
      setReels((currentReels) => currentReels.map((currentReel) => (
        currentReel._id === updatedReel._id ? updatedReel : currentReel
      )))
    } catch {
      setEndorseError(`Could not appreciate “${reel.title}”. Please try again.`)
    } finally {
      setPendingReelId('')
    }
  }

  const connectionMessage = isLoading
    ? 'Connecting to reels'
    : loadError
      ? 'API unavailable'
      : 'Live from MongoDB'

  return (
    <main className="reels-app">
      <header className="site-header">
        <a className="brand" href="#top" aria-label="Loop home">
          <span className="brand-mark" aria-hidden="true">L</span>
          <span>loop<span className="brand-period">.</span></span>
        </a>
        <div className="header-caption marquee" aria-hidden="true">
          <div className="marquee-track">
            <span>COLLECT A LITTLE JOY <b>✳</b> SHORT FILMS FOR THE IN-BETWEEN <b>✳</b> FIND A NEW PERSPECTIVE <b>✳</b></span>
            <span>COLLECT A LITTLE JOY <b>✳</b> SHORT FILMS FOR THE IN-BETWEEN <b>✳</b> FIND A NEW PERSPECTIVE <b>✳</b></span>
          </div>
        </div>
        <span className={`connection-status${loadError ? ' connection-status--error' : ''}`} role="status">
          <span className="status-dot" aria-hidden="true" />
          {connectionMessage}
        </span>
      </header>

      <div className="reels-layout" id="top">
        <aside className="intro-panel" aria-labelledby="page-title">
          <p className="eyebrow">THE DAILY SCROLL</p>
          <h1 id="page-title">Small moments.<br />Big feeling.</h1>
          <p className="intro-copy">
            Short films, thoughtful finds, and details worth staying for.
          </p>
          <div className="scroll-hint">
            <span className="scroll-hint__icon" aria-hidden="true">↓</span>
            <span>Scroll to explore</span>
          </div>
          <p className="issue-label">VOL. 01 <span>—</span> OPEN EDITION</p>
        </aside>

        <section className="reel-feed" aria-label="Vertical reels" tabIndex={0}>
          {isLoading && <p className="feed-message" role="status">Loading reels…</p>}
          {!isLoading && loadError && (
            <div className="feed-message feed-message--error" role="alert">
              <p>{loadError}</p>
              <button className="retry-button" type="button" onClick={() => loadReels()}>
                Retry loading reels
              </button>
            </div>
          )}
          {!isLoading && !loadError && reels.length === 0 && (
            <p className="feed-message">No reels are available yet.</p>
          )}
          {!isLoading && !loadError && reels.map((reel, index) => (
            <ReelCard
              key={reel._id}
              reel={reel}
              index={index}
              total={reels.length}
              onEndorse={endorseReel}
              isEndorsing={pendingReelId === reel._id}
            />
          ))}
          {endorseError && <p className="api-feedback" role="alert">{endorseError}</p>}
        </section>

        <aside className="side-note" aria-label="About this collection">
          <span className="side-note__line" aria-hidden="true" />
          <p>Made for the<br />in-between.</p>
          <span className="side-note__count">01 <span aria-hidden="true">—</span> {String(reels.length).padStart(2, '0')}</span>
        </aside>
      </div>
    </main>
  )
}

export default App

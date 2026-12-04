import { useEffect, useRef, useState } from 'react'
import { observeReelPlayback } from './reelPlayback.js'

function ReelCard({ reel, index, total, onEndorse, isEndorsing = false }) {
  const containerRef = useRef(null)
  const videoRef = useRef(null)
  const [isPlaying, setIsPlaying] = useState(false)
  const [playbackError, setPlaybackError] = useState('')

  useEffect(() => {
    const video = videoRef.current
    const container = containerRef.current

    if (!video || !container) {
      return undefined
    }

    let mounted = true
    const handlePlay = () => setIsPlaying(true)
    const handlePause = () => setIsPlaying(false)
    const handlePlaybackError = () => {
      if (mounted) {
        setPlaybackError('Video could not start. Use the play control to try again.')
      }
    }

    video.addEventListener('play', handlePlay)
    video.addEventListener('pause', handlePause)

    const disconnectObserver = observeReelPlayback({
      container,
      video,
      onPlaybackError: handlePlaybackError,
    })

    return () => {
      mounted = false
      video.removeEventListener('play', handlePlay)
      video.removeEventListener('pause', handlePause)
      disconnectObserver()
    }
  }, [])

  function togglePlayback() {
    const video = videoRef.current

    if (!video) {
      return
    }

    setPlaybackError('')

    if (video.paused) {
      video.play().catch(() => {
        setPlaybackError('Video could not start. Check the connection and try again.')
      })
    } else {
      video.pause()
    }
  }

  const title = reel.title ?? reel.caption ?? 'Untitled reel'
  const creator = reel.creator ?? reel.author ?? 'Unknown creator'
  const videoUrl = reel.videoUrl ?? reel.video ?? ''
  const endorsements = Number(reel.endorsements ?? 0)
  const accent = reel.accent ?? 'blue'

  return (
    <article
      ref={containerRef}
      className={`reel-card reel-card--${accent}`}
      aria-label={`Reel ${index + 1}: ${title}`}
    >
      <video
        ref={videoRef}
        className="reel-video"
        src={videoUrl}
        muted
        loop
        playsInline
        preload="none"
        aria-label={`${title}, video by ${creator}`}
      />
      <div className="reel-shade" aria-hidden="true" />
      <div className="reel-topline">
        <span className="reel-index">{String(index + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}</span>
        <span className="reel-category">{reel.category ?? 'FEATURED'}</span>
      </div>
      <div className="reel-caption">
        <div className="creator-line">
          <span className="creator-avatar" aria-hidden="true">
            {creator.split(' ').map((part) => part[0]).join('').slice(0, 2)}
          </span>
          <span className="creator-name">{creator}</span>
          {reel.handle && <span className="creator-handle">{reel.handle}</span>}
        </div>
        <h2>{title}</h2>
        <p className="reel-description">
          {reel.description ?? 'A frame from the in-between. Take a breath and stay a while.'}
        </p>
        <div className="reel-actions">
          <button
            className="playback-toggle"
            type="button"
            aria-label={isPlaying ? 'Pause reel video' : 'Play reel video'}
            onClick={togglePlayback}
          >
            <span aria-hidden="true">{isPlaying ? 'Ⅱ' : '▶'}</span>
          </button>
          {onEndorse ? (
            <button
              className="endorse-button"
              type="button"
              onClick={() => onEndorse(reel)}
              disabled={isEndorsing}
              aria-label={isEndorsing
                ? 'Saving appreciation'
                : `Appreciate ${title}. ${endorsements.toLocaleString()} appreciations`}
            >
              <span aria-hidden="true">✳</span>
              <span>{isEndorsing ? 'Saving…' : `${endorsements.toLocaleString()} appreciations`}</span>
            </button>
          ) : (
            <span className="endorsement-preview">
              <span aria-hidden="true">✳</span> {endorsements.toLocaleString()} appreciations
            </span>
          )}
        </div>
        {playbackError && <p className="playback-error" role="status">{playbackError}</p>}
      </div>
      <span className="reel-decoration" aria-hidden="true">L</span>
    </article>
  )
}

export default ReelCard

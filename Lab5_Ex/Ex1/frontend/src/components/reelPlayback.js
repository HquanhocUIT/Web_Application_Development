export function observeReelPlayback({
  container,
  video,
  Observer = globalThis.IntersectionObserver,
  onPlaybackError = () => {},
}) {
  if (!Observer) {
    video.pause()
    return () => video.pause()
  }

  const observer = new Observer((entries) => {
    for (const entry of entries) {
      if (entry.target !== container) {
        continue
      }

      if (entry.isIntersecting && entry.intersectionRatio >= 0.75) {
        video.play().catch(onPlaybackError)
      } else {
        video.pause()
      }
    }
  }, { threshold: 0.75 })

  observer.observe(container)

  return () => {
    observer.disconnect()
    video.pause()
  }
}

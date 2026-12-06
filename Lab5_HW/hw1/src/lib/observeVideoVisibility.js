function observeVideoVisibility(video, {
  IntersectionObserverImpl = globalThis.IntersectionObserver,
  onPlaybackError = () => {},
} = {}) {
  if (!video || !IntersectionObserverImpl) {
    return () => video?.pause();
  }

  const observer = new IntersectionObserverImpl((entries) => {
    for (const entry of entries) {
      if (entry.target !== video) continue;

      if (entry.isIntersecting && entry.intersectionRatio >= 0.5) {
        try {
          const playPromise = video.play();
          playPromise?.catch(onPlaybackError);
        } catch (error) {
          onPlaybackError(error);
        }
      } else {
        video.pause();
      }
    }
  }, { threshold: [0, 0.5, 1] });

  observer.observe(video);

  return () => {
    observer.disconnect();
    video.pause();
  };
}

export { observeVideoVisibility };

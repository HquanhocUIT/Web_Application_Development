import { useEffect, useRef, useState } from 'react';
import { Icon } from './Icon.jsx';
import { RecoilTelemetryHud } from './RecoilTelemetryHud.jsx';
import { observeVideoVisibility } from '../lib/observeVideoVisibility.js';

function ReelCard({ videoSrc, videoSrc60Fps, telemetry }) {
  const videoRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  const [playbackError, setPlaybackError] = useState(false);
  const activeSource = videoSrc60Fps || videoSrc;

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return undefined;

    const handlePlay = () => { setIsPlaying(true); setPlaybackError(false); };
    const handlePause = () => setIsPlaying(false);
    video.addEventListener('play', handlePlay);
    video.addEventListener('pause', handlePause);

    const stopObserving = observeVideoVisibility(video, {
      onPlaybackError: (error) => { if (error?.name !== 'AbortError') setPlaybackError(true); },
    });

    return () => {
      video.removeEventListener('play', handlePlay);
      video.removeEventListener('pause', handlePause);
      stopObserving();
    };
  }, [activeSource]);

  async function togglePlayback() {
    const video = videoRef.current;
    if (!video) return;
    if (!video.paused) {
      video.pause();
      return;
    }

    try {
      await video.play();
      setPlaybackError(false);
    } catch {
      setPlaybackError(true);
    }
  }

  function toggleMuted() {
    const video = videoRef.current;
    if (!video) return;
    video.muted = !video.muted;
    setIsMuted(video.muted);
  }

  return (
    <article className="reel-card" aria-label="Sample vertical replay">
      {/* HTML video playback follows the encoded source cadence, including 60 fps media. */}
      <video ref={videoRef} className="reel-video" src={activeSource} muted={isMuted} loop playsInline preload="metadata" aria-label="CC0 sample video footage used as a visual placeholder" />
      <div className="video-wash" />
      <div className="reel-topline"><span className="clip-tag"><Icon name="play" size={11} fill="currentColor" /> CLIP 08:42</span><button className="reel-more" type="button" aria-label="More clip options"><Icon name="more" size={20} /></button></div>
      <div className="reel-overline"><span className="reel-ring"><i /></span> PRACTICE LOBBY <span className="tiny-separator">/</span> DEMO FEED</div>
      <div className="reel-title"><span className="reel-kicker">ROUND 08 · 01:28</span><h2>Hold the line.<br /><em>Read the room.</em></h2><p>A sample clip inside a simulated esports replay experience.</p></div>
      <div className="reel-bottom-row"><div className="clip-source"><span className="source-avatar">V</span><span><b>Vanta Replay Lab</b><small>CC0 sample footage · 60 fps sources supported</small></span></div><div className="reel-controls"><button type="button" onClick={togglePlayback} aria-label={isPlaying ? 'Pause sample video' : 'Play sample video'} aria-pressed={isPlaying}><Icon name={isPlaying ? 'pause' : 'play'} size={15} fill={isPlaying ? 'currentColor' : 'none'} /></button><button type="button" onClick={toggleMuted} aria-label={isMuted ? 'Unmute sample video' : 'Mute sample video'} aria-pressed={!isMuted}><Icon name={isMuted ? 'volumeX' : 'volume'} size={16} /></button></div></div>
      {playbackError && <p className="playback-notice" role="status">Autoplay was blocked. Use the play control to start the sample.</p>}
      <RecoilTelemetryHud compact telemetry={telemetry} />
      <div className="reel-progress"><i /></div>
      <span className="reel-cc">CC0 · SAMPLE</span>
    </article>
  );
}

export { ReelCard };

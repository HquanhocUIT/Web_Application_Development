# HW1 — Esports Reels

React + Vite frontend prototype for a simulated vertical esports replay interface.

## Run locally

```bash
npm install
npm run dev
```

Create a production build with `npm run build`.

## Demo data and media

The video is a sample clip hosted in MDN's cc0-videos examples. The clip is a flower close-up, not game footage; see the [MDN video example](https://interactive-examples.mdn.mozilla.net/pages/tabbed/video.html). It is used as placeholder footage, not as esports evidence. Player and team names, event/stage, timeline events, FPS, vertical recoil, sync offset, and evidence visualizations are fictional simulated UI data. No real player, tournament, match, or incident is represented.

No environment variables are required. `.env` is ignored; `.env.example` records that the demo currently needs no configuration.

## Evidence filters and video playback

Evidence records load from `public/evidence.json`. Player and tournament-stage filters are derived from the loaded list, and each filter change cancels its previous request. Player names and all evidence details in this fixture are demonstration data only.

The reel uses `IntersectionObserver` to play at least half-visible video and pause offscreen video. `ReelCard` accepts an optional `videoSrc60Fps` MP4 source; browser playback follows the encoded frame rate. The bundled CC0 flower sample is only placeholder footage and is not represented as a 60 fps esports clip.

Run interaction checks with `npm test`.
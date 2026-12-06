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

## API and database

Install MongoDB Community Server and start it as a single-node Replica Set for local development. Transactions are required for endorsements; a standalone MongoDB server is not supported. Configure the connection with `MONGODB_URI` in a local `.env` file, using `.env.example` as a template. The example URI expects a Replica Set named `rs0`.

For a local Windows setup, create a data directory with `New-Item -ItemType Directory -Force C:\data\db`, run `mongod --dbpath C:\data\db --replSet rs0`, then in another terminal run `mongosh --eval "rs.initiate()"`. If MongoDB is already installed as a service, configure its startup options with `--replSet rs0`, restart it, and initiate the set once with `mongosh --eval "rs.initiate()"`.

Start the API with `npm run dev:server`, then seed the simulated sample reels with `npm run seed`. Start Vite in a second terminal with `npm run dev`; Vite proxies `/api` requests to Express on port 3001. The API creates the compound unique signature index before it starts accepting requests.

`GET /api/v2/reels` returns the stored reels. `PATCH /api/v2/reels/:id/endorse` requires a stable anonymous `voterId`; the server stores only its SHA-256 hash. A MongoDB transaction inserts the signature and increments `endorseCount` atomically. Repeated endorsements for the same reel return HTTP 409.

## Evidence filters and video playback

Evidence records load from MongoDB, seeded from `public/evidence.json`. Player and tournament-stage filters are derived from the loaded list, and each filter change cancels its previous request. Player names and all evidence details in this fixture are demonstration data only.

The reel uses `IntersectionObserver` to play at least half-visible video and pause offscreen video. `ReelCard` accepts an optional `videoSrc60Fps` MP4 source; browser playback follows the encoded frame rate. The bundled CC0 flower sample is only placeholder footage and is not represented as a 60 fps esports clip.

Run interaction checks with `npm test`. With a running Replica Set and configured `.env`, run `npm run test:concurrency` to send simultaneous endorsements and verify exactly one succeeds and the counter increments once.

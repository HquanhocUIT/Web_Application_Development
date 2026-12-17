> Current 17 December 2026 results, Word reports and setup: [Lab5_HW README](../README.md) and [task review](../TASK_REVIEW.md). Dated notes below document earlier runs.

# Lab5_HW — Homework projects

## HW1 — Esports Reels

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

Install MongoDB Community Server and start it as a single-node Replica Set for local development. Transactions are required for endorsements; a standalone MongoDB server is not supported. In the `hw1` folder, create a local environment file with `Copy-Item .env.example .env`, then set `MONGODB_URI` there. The example URI expects a Replica Set named `rs0`.

For a local Windows setup, create a data directory with `New-Item -ItemType Directory -Force C:\data\db`, run `mongod --dbpath C:\data\db --replSet rs0`, then in another terminal run `mongosh --eval "rs.initiate()"`. If MongoDB is already installed as a service, configure its startup options with `--replSet rs0`, restart it, and initiate the set once with `mongosh --eval "rs.initiate()"`.

Start the API with `npm run dev:server`, then seed the simulated sample reels with `npm run seed`. Start Vite in a second terminal with `npm run dev`; Vite proxies `/api` requests to Express on port 3001. The API creates the compound unique signature index before it starts accepting requests.

`GET /api/v2/reels` returns the stored reels. `PATCH /api/v2/reels/:id/endorse` requires a stable anonymous `voterId`; the server stores only its SHA-256 hash. A MongoDB transaction inserts the signature and increments `endorseCount` atomically. Repeated endorsements for the same reel return HTTP 409.

## Evidence filters and video playback

Evidence records load from MongoDB, seeded from `public/evidence.json`. Player and tournament-stage filters are derived from the loaded list, and each filter change cancels its previous request. Player names and all evidence details in this fixture are demonstration data only.

The reel uses `IntersectionObserver` to play at least half-visible video and pause offscreen video. `ReelCard` accepts an optional `videoSrc60Fps` MP4 source; browser playback follows the encoded frame rate. The bundled CC0 flower sample is only placeholder footage and is not represented as a 60 fps esports clip.

## Checks

`npm test` runs the unit and API validation checks. `npm run test:concurrency:memory` starts a temporary, real one-member MongoDB Replica Set, sends 12 concurrent endorsement requests, and checks one HTTP 200, eleven HTTP 409 responses, one stored signature, and a count of one. On first run, MongoDB Memory Server downloads a MongoDB binary into ignored `node_modules` cache. To test against your configured database instead, use `npm run test:concurrency` with the API's Replica Set URI in `.env`.

Start the frontend at the Playwright test URL in one terminal with `npm run dev -- --host 127.0.0.1 --port 4189 --strictPort`; in another terminal, run `npm run test:browser`. The browser checks video playback, scroll snap, telemetry, filter combinations, stale-request cancellation, endorsement count updates, and an axe WCAG 2.2 AA scan. Set `PLAYWRIGHT_BASE_URL` to use a different frontend URL.

To run Lighthouse on the production build, use `npm run build`, start `npm run preview -- --host 127.0.0.1 --port 4173`, then run Lighthouse once with its default mobile preset and again with `--preset=desktop`. In the final Task 4 run, Performance and Accessibility both measured 100/100 on mobile and desktop. The measured test context and findings are recorded in `AI_FAILURE_AUDIT.md`.

## HW2 — Agentic WebMCP Evidence & Chat Copilot

From this `hw1` directory, start the independent HW2 app with:

```powershell
Set-Location ..\hw2
npm install
npm run dev
```

Check its strict input/security tests, typecheck, and production build with `npm.cmd test`, `npm.cmd run typecheck`, and `npm.cmd run build`. The app has no API server, database, or secret-bearing environment configuration. All displayed case telemetry and timeline entries are simulated.

### Code Contract

| Human Interface | Agent Interface |
| --- | --- |
| Evidence dashboard shows sample player profiles, simulated telemetry, and demo timeline markers. The chat composer validates and displays user text; instruction-like input is rejected as untrusted data. | `queryEvidenceTelemetry` and `compareBanTimeline` are read-only tools. They return illustrative values and mark outputs as untrusted. `draftCommunityAppeal` uses a strict JSON Schema and Zod validation. |
| “Draft an appeal” and editable draft changes are user-controlled. Generating a draft opens a visible confirmation dialog; Escape or Decline leaves the draft unchanged. | `draftCommunityAppeal` sanitizes bounded text, rejects prompt-injection patterns, then requires affirmative confirmation before committing the draft to React state. Invalid, missing, or denied confirmation causes no write. |
| The app remains usable when WebMCP is unsupported and reports that state in the copilot panel. | Tools register with `document.modelContext` when present; the legacy navigator location is feature-detected for older implementations. Registration receives an `AbortSignal`, which is aborted during React effect cleanup. |
| Drafts stay in the page editor and are not submitted or persisted. Keyboard focus, semantic controls, reduced motion, and responsive layouts are supported. | The app publishes tool descriptions and policy in `public/llms.txt`; `public/robots.txt` grants crawlers access to the demo page. No tool submits an appeal or executes commands. |

The WebMCP browser API is an early preview and requires enabling Chrome’s `#enable-webmcp-testing` flag for local testing. In Task 4, Chrome 158.0.8127.89 with Lighthouse 12.8.2 measured Performance 100/100 and Accessibility 100/100 on the production preview in mobile and desktop presets. Chrome’s native WebMCP API was exercised directly; no external AI agent or live case source is connected. Detailed results and the observed accessibility fix are in `AI_FAILURE_AUDIT.md`.

## HW3 — Multi-Room Real-Time Chat

The HW3 app is in `Lab5_HW/hw3`. It provides the Community Appeal Hub (`#JusticeForHimassTanVuu`) and Hẹn Hò Nhưng Không Yêu rooms. Messages are persisted by the Express/Mongoose API and published through room-scoped MongoDB Change Streams to Pusher private channels. Google sign-in uses Firebase Authentication; the API derives sender identity from a verified Firebase ID token.

### Run locally

From `Lab5_HW/hw3`, copy `.env.example` to `.env` and fill in the values. Start MongoDB as a Replica Set or use an Atlas URI (Change Streams do not work with standalone MongoDB). Configure the Firebase Web app values and enable the Google provider in Firebase Console. For the Admin SDK, use Application Default Credentials; for local development set `GOOGLE_APPLICATION_CREDENTIALS` to an ignored service-account JSON file under `secrets/`. Create a Pusher Channels app and set its credentials. Never commit `.env` or service-account JSON.

Start backend and frontend in separate terminals:

```powershell
npm install
npm run dev:server
```

```powershell
npm run dev
```

The backend listens on port 4000 and the Vite dev server proxies `/api`. The UI requires Google sign-in before loading history or sending messages. Production builds use `npm run build`; configure the `VITE_*` public Firebase and Pusher values at build time and server-only credentials in the backend runtime.

### HW3 Code Contract

| Human Interface | Authenticated API and Realtime Contract |
| --- | --- |
| People can select either room, read its own message history, and send a message after Google sign-in. The responsive drawer exposes its expanded state and works with keyboard and touch. | `GET` and `POST /api/rooms/:roomId/messages` require a Firebase `Authorization: Bearer` ID token. Missing/invalid tokens return HTTP 401. Sender UID/name are derived from verified claims; client-supplied identity fields are rejected. |
| The UI shows connection/authentication errors and does not label local placeholder content as live messages. | `POST /api/pusher/auth` verifies the same Firebase token and allows only the two known `private-room-*` channels. MongoDB Change Stream inserts publish to their corresponding Pusher private channel. |
| Room changes unsubscribe the old Pusher channel, detach event listeners, cancel stale history requests, and deduplicate messages by `_id`. | One cached Pusher client is shared by the realtime hook; one connection across 20+ messages still requires live Pusher/MongoDB credentials to verify. |

### Task 4 verification and deployment

Verified locally on 6 December 2026: HW1 tests 9/9, browser tests 5/5, and Replica Set concurrency test (one HTTP 200, eleven HTTP 409, one signature/counter); HW2 tests 9/9 and typecheck; HW3 authentication tests 5/5. All three production builds passed. Chrome checks at mobile 390×844 and desktop 1280×900 selected both rooms, checked `aria-expanded`, verified visible controls were at least 44×44 px, reported zero horizontal overflow, and found zero axe WCAG 2.2 AA violations. The 600 px container breakpoint was checked at 599 px and 600 px content widths.

Live OAuth, Change Stream delivery, Pusher authorization, and the 20+ message WebSocket connection count were not verified: this workspace has no Firebase, MongoDB, or Pusher credentials/configuration. Lighthouse was not run because no Lighthouse package is available and npm registry access is blocked; no Lighthouse score is claimed. Full-stack deployment is **not deployed**. The available Sites hosting supports static sites or Workers, while this app's backend requires Express, MongoDB Change Streams, and server credentials; no compatible deployment credentials or external service configuration are available. No deployed URL exists yet. Configure those services first, deploy frontend and backend, then replace this status with URLs verified from the live services.

Git repository: [Web_Application_Development](https://github.com/HquanhocUIT/Web_Application_Development).

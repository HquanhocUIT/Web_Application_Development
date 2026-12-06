# TASK DECOMPOSITION — Lab5_HW / HW1 Esports Reels

Scope: track only the HW1 task supplied in the project request. No prior Lab5 task decomposition file was present, so future task names and requirements are intentionally not inferred.

## Task 1: React + Vite Esports Reels interface

**Status: Complete**

**Progress:** React + Vite scaffold and responsive simulated esports replay UI are complete. `npm run build` passes. Reviewed the project scope, simulated data labels, keyboard focus styles, reduced-motion handling, and responsive layouts.

**Acceptance criteria**
- React + Vite app runs from `Lab5_HW/hw1` and produces a production build.
- UI contains `EvidenceGrid`, `ReelCard`, and `RecoilTelemetryHud` components.
- Vertical video feed uses CSS scroll snap and viewport-relative sizing; telemetry shows FPS, vertical recoil degrees, and sync offset.
- A CSS keyframe marquee, simulated player and tournament stage, timeline, and interactive Endorse button are present.
- Sample footage is identified as placeholder media; simulated data is labeled clearly and does not claim facts about a real incident.
- Layout adapts to mobile and desktop and uses semantic controls, visible focus, and reduced-motion support.

## Task 2: Viewport Playback and Evidence Filters

**Status: Complete**

**Progress:** Added visibility-based playback and cleanup, `play()` rejection handling, an optional 60 fps source, abortable evidence requests, and pure player/stage filtering. Six interaction checks pass; a Vite HTTP check confirmed the app and fixture load and an in-flight request aborts; the production build passes.

**Acceptance criteria**
- `IntersectionObserver` plays the visible reel, pauses it outside the viewport, catches `video.play()` rejections, and disconnects on cleanup.
- The video component accepts an optional 60 fps source; native playback uses the encoded source frame rate.
- Evidence filters combine Himass/TanVuu and tournament stage through pure derived state; filter buttons are semantic, keyboard-operable, and expose `aria-pressed`.
- Evidence records use stable `_id` keys. Filter changes and unmount abort stale fetch requests.
- `prefers-reduced-motion` remains supported.
- Relevant interaction checks and the production build pass.

## Task 3: Express API, MongoDB transactions, and endorsement integration

**Status: Implemented; Replica Set integration check pending environment setup**

**Progress:** Added Express 5 API routes, Mongoose 8 models, compound unique endorsement index, request validation, and transaction-backed signature plus `$inc` updates. The React UI now loads MongoDB reels, displays stored telemetry, and updates the displayed endorsement count from the API response. Added a simulated-data seed command and a concurrent request integration check. This environment currently has no MongoDB server listening on `127.0.0.1:27017`, so the transaction and concurrent request check cannot run until a Replica Set is configured.

**Acceptance criteria**
- `EvidenceReel` stores video metadata, player, stage, telemetry, and endorsement count; `AppealSignature` enforces unique `{ reelId, voterHash }`.
- Express exposes `GET /api/v2/reels` and validated `PATCH /api/v2/reels/:id/endorse` endpoints.
- An endorsement signature and atomic `$inc` execute in one MongoDB transaction; duplicate key errors return HTTP 409.
- The frontend loads reels, handles request/endorsement loading and errors, and updates the visible count from the server response.
- Mongo configuration uses `process.env.MONGODB_URI`, `.env.example`, and ignores `.env`; no secret is committed.
- Build and interaction checks pass. The concurrency integration check passes with a transaction-capable Replica Set, or the missing Replica Set is clearly reported with setup instructions.

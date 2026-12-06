# TASK DECOMPOSITION — Lab5_HW

Scope: track the Lab5_HW homework tasks supplied in project requests. HW1 and HW2 are complete. HW3 is specified below and has not started.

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

**Status: Complete**

**Progress:** Added Express 5 API routes, Mongoose 8 models, compound unique endorsement index, request validation, and transaction-backed signature plus `$inc` updates. The React UI loads MongoDB reels, displays stored telemetry, and updates the displayed endorsement count from the API response. The 12-request concurrency check passed against a temporary MongoDB Replica Set: one 200, eleven 409, stored counter one, and one signature.

**Acceptance criteria**
- `EvidenceReel` stores video metadata, player, stage, telemetry, and endorsement count; `AppealSignature` enforces unique `{ reelId, voterHash }`.
- Express exposes `GET /api/v2/reels` and validated `PATCH /api/v2/reels/:id/endorse` endpoints.
- An endorsement signature and atomic `$inc` execute in one MongoDB transaction; duplicate key errors return HTTP 409.
- The frontend loads reels, handles request/endorsement loading and errors, and updates the visible count from the server response.
- Mongo configuration uses `process.env.MONGODB_URI`, `.env.example`, and ignores `.env`; no secret is committed.
- Build and interaction checks pass. The concurrency integration check passes with a transaction-capable Replica Set, or the missing Replica Set is clearly reported with setup instructions.

## Task 4: Playback, API concurrency, Lighthouse, and accessibility audit

**Status: Complete**

**Progress:** Verified real Chrome video playback, computed vertical scroll snap, telemetry from API data, combined Himass/TanVuu and stage filters, request cancellation, and server response count updates with Playwright. Verified duplicate concurrent endorsements on MongoDB Replica Set: one HTTP 200, eleven HTTP 409, `endorseCount=1`, and one signature. Fixed three accessibility findings from Lighthouse/axe. Production build passes; Lighthouse mobile and desktop Performance are both 100/100 and Accessibility is 100/100. See `AI_FAILURE_AUDIT.md` for measured results and before/after fixes.

**Acceptance criteria**
- Video playback, scroll snap, telemetry, filters, and AbortController behavior pass Chrome browser checks.
- Concurrent endorsement requests produce one increment and return HTTP 409 for duplicate signatures.
- Production build passes; Lighthouse mobile and desktop Performance score 100/100.
- Automated WCAG 2.2 AA axe scan reports no violations; Lighthouse Accessibility scores 100/100 on mobile and desktop.
- `AI_FAILURE_AUDIT.md` records only observed findings, with causes, code before/after, and verification results.

## HW2: Agentic WebMCP Evidence & Chat Copilot

**Status: Complete**

**Objective:** Build a dual-interface web app for people and browser AI agents using W3C WebMCP 2026.

### Task 1: Frontend Evidence & Chat Copilot

**Status: Complete**

**Progress:** Created an independent React + Vite app in `Lab5_HW/hw2` with a responsive Evidence Dashboard and Chat Copilot. The dashboard shows Himass/TanVuu profiles, telemetry cards, and a ban timeline. The chat accepts prompts and creates an editable appeal draft. HW1 player names are reused; telemetry and timeline values are clearly labeled simulated and are not presented as verified case facts. Production build passes.

**Acceptance criteria**
- A responsive Evidence Dashboard displays Himass and TanVuu profiles, telemetry, and a ban timeline.
- A Chat Copilot accepts a user prompt and provides an editable community appeal draft.
- Reused HW1 names and illustrative data are clearly distinguished; simulated values are not presented as verified evidence.
- The frontend is implemented in `Lab5_HW/hw2`, does not modify HW1 source, and follows `Lab5_HW/project_rules.md`.
- `npm run build` succeeds from `Lab5_HW/hw2`.

### Task 2: WebMCP Tools and Lifecycle

**Status: Complete**

**Progress:** Added `useWebMcpChatTools` and three typed, validated Imperative API tools. Checked the current WebMCP draft and Chrome guidance before implementation: use `document.modelContext` in current browsers, retain the requested `'modelContext' in navigator` legacy check, and pass an `AbortSignal` to `registerTool()` then abort it on cleanup. The WebMCP API does not define an `unregisterTool()` method. Added a visible unsupported-browser fallback. Production build, TypeScript typecheck, and all six tool tests pass.

**Scope:** Expose evidence queries and appeal drafting as WebMCP tools and manage their browser lifecycle.

**Acceptance criteria**
- `queryEvidenceTelemetry` is registered with `readOnlyHint=true` and returns FPS stability, vertical recoil, and desync metrics.
- `compareBanTimeline` is registered with `readOnlyHint=true` and compares server ban logs with 60 fps handcam video.
- `draftCommunityAppeal` is registered with `readOnlyHint=false` and validates input against a strict JSON/Zod `inputSchema`.
- WebMCP tools are registered in `useEffect`; cleanup aborts the registration `AbortSignal`, which unregisters the tools. The API does not define `unregisterTool()`.
- Feature detection checks `'modelContext' in navigator` for the legacy location and prefers current `document.modelContext` when available.
- A clear fallback UI is shown in browsers without WebMCP support.
- References: [W3C WebMCP draft](https://github.com/webmachinelearning/webmcp), [Chrome Imperative API](https://developer.chrome.com/docs/ai/webmcp/imperative-api), [Chrome API updates](https://developer.chrome.com/docs/ai/webmcp/updates).
- Tool behavior and registration lifecycle checks pass.

### Task 3: Consent Gate, Security, and Agent Discovery

**Status: Complete**

**Progress:** Added an explicit consent dialog for manual and agent-generated drafts. The draft tool validates strict Zod input, sanitizes bounded plain text, rejects instruction-like payloads, and only commits after affirmative consent. Invalid input, declined/missing consent, and injection checks pass. Added `public/llms.txt` and explicit crawler rules in `public/robots.txt`. Verified the current WebMCP CG draft dated 4 December 2026: it does not define `requestUserInteraction()`/`ModelContextClient`; the older Chrome security explainer still describes it as under discussion. The app calls that method only when a client actually supplies it, and otherwise requires visible page confirmation.

**Scope:** Gate mutations on user consent, defend against unsafe agent input, and publish agent discovery files.

**Acceptance criteria**
- Every agent draft write uses `client.requestUserInteraction()` when the browser/client exposes that draft API; otherwise a visible page confirmation is required before state changes. Missing or denied consent produces no mutation. Manual draft generation also requires the visible confirmation.
- Prompt injection is mitigated, inputs are sanitized, and agent actions do not silently mutate state.
- `public/llms.txt` and `public/robots.txt` are provided.
- References: [current WebMCP CG draft](https://webmachinelearning.github.io/webmcp/), [Chrome WebMCP tool security guidance](https://developer.chrome.com/docs/ai/webmcp/secure-tools).

### Task 4: Testing, Lighthouse, and AI Failure Audit

**Status: Complete**

**Progress:** Verified the Human Interface on desktop/mobile and the Agent Interface in Chrome 158, including the native WebMCP preview in an isolated profile with its test flag enabled. Checked the three native tools, Zod rejection, prompt injection, consent denied/accepted and concurrent requests, unsupported-browser fallback, React effect cleanup, and responsive overflow. Fixed the observed axe `label-content-name-mismatch` for the brand and review-analyst button; desktop/mobile axe WCAG 2.2 AA scans report zero violations. Production build, typecheck, and all 9 unit tests pass. Lighthouse 12.8.2 on the production preview reports Performance 100/100 and Accessibility 100/100 for both mobile and desktop. Added HW2 Code Contract table to README and documented the observed failure and verification in AI_FAILURE_AUDIT.md. Native API checks directly invoked local tools; they did not use an external AI agent or verified evidence source.

**Scope:** Verify the dual-interface app, WebMCP tool behavior and lifecycle, consent/security gates, accessibility, and performance; document observed AI failures.

**Acceptance criteria**
- Three native WebMCP tools register; read-only outputs, write draft behavior, invalid Zod input, consent denied/accepted, and registration AbortSignal cleanup are verified.
- Browser checks cover prompt-injection rejection, sanitization, concurrent consent requests, no silent draft mutation, and the unsupported-browser fallback.
- Production build and typecheck pass; mobile/desktop responsive behavior passes; axe WCAG 2.2 AA reports zero violations at both viewport sizes.
- Lighthouse 12.8.2 production-preview scores are Performance 100/100 and Accessibility 100/100 on mobile and desktop.
- README contains the two-column Human Interface/Agent Interface Code Contract. `AI_FAILURE_AUDIT.md` documents the observed accessibility defect, cause, before/after code, and verified outcomes without invented metrics.

## HW3: Multi-Room Real-Time Chat & Production Deploy

**Status: In progress**

**Objective:** Build and deploy a responsive, accessible, real-time chat app in `Lab5_HW/hw3`. Keep the existing HW1 then HW2 order; do not change their source code.

**Chat rooms**
- Community Appeal Hub (`#JusticeForHimassTanVuu`)
- Hẹn Hò Nhưng Không Yêu (Khiêm & Hương Giang)

### Task 1: Frontend Multi-Room Chat

**Status: Complete**

**Progress:** Created the independent React + Vite frontend in `Lab5_HW/hw3` with both requested rooms, room navigation, timestamped message bubbles, and a composer. State and dispatch use separate Contexts. The adaptive drawer uses a 600px CSS container query and `aria-expanded`; interactive controls have at least 44px targets. Task 2 replaced the original local preview messages with API-backed history and sends; no simulated messages are shown as live data.

**Scope:** Create the React + Vite chat interface for both rooms, with room navigation and responsive message views.

**Acceptance criteria**
- Users can select and view both named rooms, and messages are visibly scoped to their room.
- The adaptive drawer uses a CSS `@container` query at the 600px breakpoint and a semantic toggle that reports its state with `aria-expanded`.
- Interactive touch targets are at least 44×44 CSS pixels; text contrast is at least 4.5:1. Keyboard use, visible focus, and screen-reader labels are supported under WCAG 2.2 AA.
- The layout works across mobile and desktop sizes and follows the simple component/state guidance in `project_rules.md`; use Split State/Dispatch Context only if global state is needed.
- Any unverified room or message content is identified as demo/simulated data rather than asserted as fact.
- Check the task behavior and production build, then create a Git commit for this task. The production build passes; the interface is a local preview and is not connected to a live backend.

### Task 2: Backend, Change Streams and Pusher

**Status: Implemented; service verification pending**

**Progress:** Added Express 5 and Mongoose 8 `Room`/`Message` models, room-scoped history and message APIs, and a MongoDB Change Stream filtered to inserts in the two room IDs. Change events publish to their matching Pusher room channel. Added a cached browser Pusher client, room subscribe/unsubscribe and event cleanup, message ID deduplication, abortable room-history requests, validation, and explicit server startup checks for Replica Set/Atlas plus Pusher configuration. Production build and JavaScript syntax checks pass. Integration verification is pending: HW3 has no `.env`, `MONGODB_URI` or Pusher server configuration, and local MongoDB port 27017 is unreachable. Therefore the Change Stream and actual 20+ message WebSocket connection count have not been run or claimed.

**Scope:** Implement the Express 5 and Mongoose 8 real-time message backend, with room-scoped MongoDB Change Streams and a lifecycle-safe Pusher client hook.

**Acceptance criteria**
- Message reads and change notifications are scoped to the selected room; a message in one room does not leak into the other room's feed.
- The Pusher hook establishes one WebSocket connection and reuses it while sending 20 or more messages; sending messages does not create per-message connections or subscriptions.
- Change streams, Pusher subscriptions/connections, and React effects clean up on room changes and unmount, without duplicate listeners or memory leaks.
- Async operations use `async`/`await`, validate inputs, and report loading/error states. Abortable requests are canceled when obsolete.
- Verify room isolation, delivery, connection count with 20+ messages, and cleanup; then create a Git commit for this task.

### Task 3: Firebase Authentication and Security

**Status: Implemented; live provider verification pending**

**Progress:** Added Firebase JS SDK 12.19.0 Modular Google OAuth, auth state/dispatch contexts, login/logout, ID-token retrieval, and bearer headers for chat history and writes. The Pusher authorization header reads the synchronously cached ID token, refreshed via `onIdTokenChanged`, matching the installed `pusher-js` callback contract. Express verifies Firebase ID tokens with Admin SDK 13.10.0; missing or invalid tokens receive HTTP 401 on both chat APIs and the Pusher private-channel authorization endpoint. Message sender UID/name come from verified token claims, and request validation rejects client-supplied identity fields. Pusher subscriptions and Change Stream events use private room channels authorized only for the two known room slugs. Added Firebase, MongoDB and Pusher placeholders to `.env.example`, ignored local `.env` and service-account JSON, and added middleware plus endpoint checks: `npm test` passes 5/5; production build passes; `git check-ignore .env` confirms the local env file is ignored. No Firebase web config, Admin credentials, MongoDB URI or Pusher credentials are configured here, so Google popup sign-in, real Firebase token verification, and successful private-channel authorization have not been exercised against live services.

**Scope:** Add Firebase v10+ Modular Google OAuth and secure Express API access with Firebase token verification.

**Acceptance criteria**
- Google sign-in uses the Firebase Modular SDK (v10 or newer); the UI communicates authentication state and sign-in errors.
- Express 5 `verifyFirebaseToken` middleware requires a Bearer token and verifies it server-side. Missing, malformed, expired, or invalid tokens receive HTTP 401 and cannot reach protected handlers.
- Secrets and credentials are read from environment configuration, never hardcoded. Provide safe placeholder variable names in `.env.example` and ensure local `.env` files are ignored by Git.
- Validate and sanitize untrusted message and identity inputs; authenticated writes are explicit and cannot silently mutate state.
- Check valid and invalid middleware paths, HTTP 401 behavior and secret hygiene; then create a Git commit for this task. The valid decoded-token path is unit-tested with an injected verifier; a real Firebase token requires project configuration.

### Task 4: Testing, Lighthouse, Deployment and AI Audit

**Status: Local checks complete; Lighthouse, live services and deployment pending**

**Progress:** Ran all three homework suites and production builds. HW1 unit/API tests 9/9, browser tests 5/5, and Replica Set endorsement concurrency (one success, eleven conflicts, one stored signature/counter) passed. HW2 tests 9/9 and typecheck passed. HW3 auth tests 5/5 and build passed. Chrome production-preview checks selected both rooms; checked drawer `aria-expanded`, responsive layout, 599/600 px container widths, visible touch targets ≥44×44 px, horizontal overflow, and axe WCAG 2.2 AA at mobile 390×844 and desktop 1280×900; both axe scans report zero violations. Fixed the observed drawer grid/position defect and two accessibility defects; `AI_FAILURE_AUDIT.md` records their before/after code and evidence. Live OAuth, MongoDB Change Streams, Pusher delivery, and the 20+ message single-WebSocket check remain unverified because credentials/services are absent. Lighthouse could not run: Lighthouse is not installed and access to npm registry is blocked; no score is claimed. Full-stack deployment is not available from the current Sites hosting path (static/Workers only) without Firebase, MongoDB, and Pusher configuration. No deployed URL is claimed. The Lab5 README records setup, Code Contract, current test results, and these deployment limitations.

**Scope:** Verify both rooms and authentication, measure accessibility and performance, deploy the full stack, and document observed AI/tool failures.

**Acceptance criteria**
- Checks cover room separation, real-time delivery, Change Stream and Pusher cleanup, exactly one WebSocket connection while sending 20+ messages, Google OAuth, and HTTP 401 for invalid/missing Bearer tokens.
- Verify the adaptive drawer at and around the 600px container breakpoint, its `aria-expanded` state, keyboard access, minimum 44×44px targets, and at least 4.5:1 contrast.
- WCAG 2.2 AA review is recorded; Lighthouse Accessibility is at least 95. Report only scores actually measured, with device/profile and run context. Apply the `project_rules.md` Lighthouse Performance target and report the measured result without claiming an unverified score.
- Production build and deployment checks pass. Deploy the frontend and backend, then record their working deployed URL(s) and the actual Git repository URL in the HW3 README; do not use placeholder or invented URLs as deployment evidence.
- Add an HW3 section to `AI_FAILURE_AUDIT.md` containing only failures observed during this work, their causes, actual before/after code, and verification results. If no failure was observed, state that rather than inventing one.
- Update `TASK_DECOMPOSITION.md` with verified progress and results. Provide `.env.example`, confirm `.env` is ignored, and create a Git commit for this task after checking changes.

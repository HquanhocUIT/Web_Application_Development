# TASK DECOMPOSITION — Lab5_HW / HW1 Esports Reels

Scope: track the Lab5_HW homework tasks supplied in project requests. HW1 and HW2 are complete; later tasks and requirements are intentionally not inferred.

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

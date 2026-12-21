# HW1 WBS: #JusticeForHimassTanVuu Media Social Platform

## Scope and execution rules

- Governing rules: `../../AGENTS.md` and `../project_rules.md`.
- Current authorization: final production Lighthouse optimization, full regression, rules/requirements/security/history review and final AI audit/README/WBS handoff. Previously confirmed unavailable live-service configuration remains blocked; no metric or acceptance result is invented.
- Statuses and the verification ledger distinguish implemented/measured local results from blocked live-service/content acceptance. Only executed checks are claimed, within recorded limits.
- Execute one ready authorized leaf task at a time: mark `In progress`, implement, run its checks, record actual outcomes and evidence, update status, inspect the staged diff, then commit with its WBS ID before beginning the next task. Use `Blocked` with a reason when acceptance cannot be verified; never mark it `Done` on mock-only evidence for a live-service criterion.
- Keep all changes within `Lab6_HW/HW1`. Adapt reusable code locally; do not modify previous labs, unrelated homeworks, or existing unrelated working-tree changes.

## 0. Planning baseline

### 0.1 Repository inspection and WBS

- **Status:** Done (documentation and source inspection only).
- **Dependencies:** None.
- **Acceptance criteria:** Read repository instructions and Lab6_HW rules; inspect reusable source; map every supplied requirement to tasks with dependencies, acceptance criteria, and tests; identify missing contract material without inventing it.
- **Verification performed:** Read the rules and source files listed below. Searched repository Markdown and extracted text from available DOCX reports for `Part 2`, `Slide 30`, and `media/sign`; searched the repository and workspace for presentation files and slide filenames. No Part 2 Slide 30 source or matching contract reference was found. Available repository PDFs are Lab2 homework reports, not a Part 2 slide deck. Review this document and run a staged whitespace/diff check before committing.

## Inspected reuse candidates and required adaptations

Paths in this table are relative to the repository root. Inspection identifies candidates; it does not certify them for HW1.

| Existing source | Reusable behavior | Required adaptation or gap |
| --- | --- | --- |
| `Lab6_Ex/Ex0/src/main.tsx`, `src/auth/AuthContext.tsx`, `src/components/AuthForm.tsx` | React `createRoot`, Firebase modular auth, auth listener disposal, semantic auth form/dialog | Ex0 configuration lacks `strict: true`; add strict typing, Zod for every auth input, accessible validation, and token refresh handling. |
| `Lab6_Ex/Ex2/tsconfig.json`; `Lab5_HW/hw2/src/lib/webMcpTools.ts` | Strict TypeScript configuration pattern and typed Zod schemas | Separate browser/server settings; create HW1-specific schemas rather than reuse unrelated tool schemas. |
| `Lab6_Ex/Ex1/src/upload.js`, `src/app.js`, `test/uploads.test.js` | Short-lived S3 presigned POST, MIME/size policy, Firebase Bearer verification, injected dependencies | Convert JavaScript to strict TypeScript, add Zod, expose exact `/api/v2/media/sign`, preserve server-only signing secrets, and verify provider configuration. No signature algorithm changes are needed. |
| `Lab6_Ex/Ex1/frontend/upload.js` | Native `FormData` fields plus file, direct-to-storage upload | Existing fetch upload has no byte progress. Adapt to `XMLHttpRequest.upload` progress; do not manually set multipart Content-Type or send Firebase tokens to storage. |
| `Lab6_Ex/Ex1/src/posts.js`, `test/posts.test.js` | Mongoose timestamps, ownership of issued uploads, storage verification, idempotent persistence | Strict TypeScript/Zod; canonical `_id` in responses; community feed contract; descending createdAt index without an author prefix for the main feed. Avoid copying legacy aliases/migrations without need. |
| `Lab6_Ex/Ex1/frontend/posts.js`; `Lab6_Ex/Ex3/tests/unit/feed.test.js` | Map-based deduplication and duplicate-delivery regression | Replace DOM rendering with React, require `_id`, sort deterministically, reconcile temporary optimistic entries, and reject stale versions. |
| `Lab5_HW/hw3/src/hooks/useRealtimeRoom.js`, `src/lib/pusherClient.js` | Shared Pusher client, subscription cleanup, async disposal guard, `_id` merging | Convert to strict TypeScript and feed events. Existing hook loads history and merges inserts; it does not provide reconnect delta recovery or optimistic post reconciliation. |
| `Lab5_HW/hw3/server/middleware/verifyFirebaseToken.js`, `server/routes/pusherAuth.js`, `server/services/messageChangeStream.js` | Firebase verification, private-channel authorization, persisted-event publishing | Define HW1 channels/events and validation; handle publish failure and reconnection. If retaining Change Streams, document Replica Set/Atlas dependency and close streams at shutdown. |
| `Lab4_HW/hw1/src/components/PhotoGalleryLayout.jsx`; `Lab5_HW/hw1/src/components/ReelCard.jsx` | Media navigation/dialog focus patterns and incident media card structure | Build an actual accessible Stories carousel and social post cards; adapt controls, IDs, responsive layout, and reduced motion. Existing components are not complete HW1 features. |
| `Lab6_Ex/Ex3/tests/unit/auth.test.jsx`, `tests/e2e/lab6.spec.js`; `Lab5_HW/hw1/test/browser/a11y.spec.js` | Listener cleanup, keyboard/upload journey, accessibility test patterns | Create HW1-local tests and services. Existing Lab6 E2E uses mock Firebase, in-memory persistence, and local storage fixtures; distinguish these from live integration evidence. |

## Open contract and service dependencies

1. **Part 2 Slide 30:** Not located in the inspected materials. The supplied homework requirements remain authoritative. Task 1.1 must document this gap and reconcile the slide if it becomes available. Do not claim compliance with an unseen slide or invent its field names, statuses, or routes. If a material contract conflict remains, block the affected task pending clarification.
2. **Upload provider:** Prefer the inspected S3 presigned POST approach because it supports native FormData. This is a proposed local design choice, not a slide requirement. Confirm the selected provider supports the exact transport; do not send multipart FormData to an endpoint expecting a raw PUT body. Cloudinary is an allowed alternative. Implement one provider, not all three.
3. **Live verification:** Firebase project/auth provider, MongoDB URI, Pusher configuration, storage/CDN configuration, allowed origins, and relevant credentials are not validated by this planning task. Check them only after implementation authorization. Never read or copy another homework's secrets into tracked files.

## 1. Contracts and foundation

### 1.1 Freeze the HW1 contracts

- **Status:** Done.
- **Dependencies:** 0.1; Part 2 Slide 30 availability as described above.
- **Acceptance criteria:** Document every input, DTO, error response, media type/size limit, auth boundary, channel/event shape, pagination and delta cursor, optimistic correlation ID, and retry/idempotency behavior. Require `POST /api/v2/media/sign`. Record other proposed routes as local contracts until reconciled with any available slide. Define which controls are local UI toggles versus persisted mutations, and Stories content/source without adding an unrequested Stories authoring feature.
- **Evidence:** `CONTRACTS.md` defines the local routes, DTOs, trust boundaries, immutable media version requirement, retry and cursor strategy. Content/coverage reviewed; missing slide remains disclosed.
- **Tests:** Review requirement-to-task coverage and request/response examples; include invalid-input and 401 examples. Review the missing-slide note and any later differences. No assertion of slide compliance without the source.

### 1.2 Establish strict application boundaries and tooling

- **Status:** Done.
- **Dependencies:** 1.1.
- **Acceptance criteria:** Create HW1-local React 19/Vite and Express 5/Mongoose 8 packages or clearly separated package areas, with Firebase client v10+ and Zod. Use `createRoot`; enable strict TypeScript for frontend, backend, and shared contracts. Separate presentation, use cases, domain, and injected persistence/storage/realtime adapters. Declare lockfile-backed scripts for typecheck, lint, unit/API tests, browser tests, build, and development; ignore local credentials/build artifacts.
- **Evidence:** Node 24.12/npm 11 isolated runtime; `npm ci`, typecheck, lint, build, 1 HTTP test, 1 component test and 1 production-browser root/console test passed. React 19, Express 5, Mongoose 8 and strict configs inspected. Production audit: 2 critical entries on required Mongoose/driver line (README limitation). Initial tool/runtime install failures and dev-browser timeout are recorded in `AI_Failure_Audit.md`.
- **Tests:** Clean lockfile install with `npm ci`; actual typecheck, lint, initial build, and a root-render smoke check. Inspect dependency graph for required major versions and absence of GridFS packages. Do not treat an empty test suite as functional coverage.

### 1.3 Define shared runtime validation and backend DTOs

- **Status:** Done.
- **Dependencies:** 1.1, 1.2.
- **Acceptance criteria:** Zod covers every exposed user input: auth fields, composer text, files and media metadata/alternative text, query/filter/navigation values, signing requests, post mutations, and channel authorization. Define client-reusable schemas for enforcement by each backend route as it is added in 2.1/2.2/3.1/3.2/5.1; define response/event schemas for both adapters and the later client. Client form feedback and wiring are tracked in 1.4. Reject unsupported fields and unsafe URLs; infer types from schemas where practical. Never log passwords/tokens.
- **Evidence:** `shared/contracts.ts`, `server/application/cursors.ts`, `tests/contracts.test.ts`; typecheck/lint and 7/7 backend tests passed (6 schema/cursor tests plus health). Client wiring remains 1.4.
- **Tests:** Boundary cases for whitespace, lengths, malformed URLs/IDs/cursors, unsupported MIME, zero/oversized files, unexpected properties, and forged author fields. Verify schema rejection now; each implementing backend task tests rejection before its side effects. Accessible client field feedback is verified in 1.4.

### 1.4 Wire shared validation into future client forms

- **Status:** Done.
- **Dependencies:** 1.3, 2.3; current frontend authorization.
- **Acceptance criteria:** Remaining Stories/filter client inputs use shared schemas and accessible field feedback; invalid input makes no signing or mutation call. Auth and upload-composer inputs are implemented/verified in 2.3 and 3.3.3 so this remaining task does not block the authorized upload work.
- **Tests:** Browser/component validation boundary, field association, and no-side-effect checks.

### 1.4.1 Define fictional data and frontend control contracts

- **Status:** Done.
- **Dependencies:** 1.3.
- **Acceptance criteria:** Define strict Zod schemas for demo stories/posts, local assets, source/category/saved/search controls and safe story lookup. Keep stable unique `_id` values and explicitly fictional people/events separate from backend DTOs.
- **Tests:** Schema rejection, unknown selections/fields, unique IDs and combined pure filtering; strict typecheck/lint and client suite.
- **Evidence:** `client/social/contracts.ts`, `demo.ts`, and three contract tests. Typecheck/lint and 25/25 client tests passed. Control wiring is tracked in 1.4.2 and feature tasks.

### 1.4.2 Wire validated social controls

- **Status:** Done.
- **Dependencies:** 1.4.1, 4.1, 4.2.
- **Acceptance criteria:** Ensure Stories selection and feed source/category/search/saved controls use the shared validated contracts, with accessible feedback and no mutation/signing side effects for invalid input. Auth/composer validation remains reused from completed upload tasks.
- **Evidence:** Reviewed validated Story lookup, source/category buttons, saved booleans, bounded search, cursor responses and reused auth/file/caption inputs. Added an oversized programmatic-search regression: accessible error feedback, unchanged results and no API call. Typecheck/lint and 33/33 client tests passed; the feature browser suite had passed 17/17.
- **Tests:** Feature component/browser tests and final input-boundary review.

## 2. Authentication and persistence

### 2.1 Integrate server Firebase verification and protect every mutation

- **Status:** Done.
- **Dependencies:** 1.3.
- **Acceptance criteria:** Install Firebase client v10+ for later client wiring (2.3). Server requires Bearer ID tokens and verifies them using the established Admin SDK, derives actor UID from verified identity, and rejects missing/malformed/invalid/expired credentials with HTTP 401 before side effects. Cover signing, post creation, any other implemented mutation, and Pusher authorization. Enforce ownership/channel permissions, with 403 for an authenticated actor lacking permission. Client auth lifecycle and user-state cleanup are tracked in 2.3.
- **Evidence:** `server/http/auth.ts`, `server/infrastructure/firebase.ts`, centralized errors/CORS/security headers, and `tests/auth.test.ts`. Typecheck/lint and 11/11 backend tests passed. Every `/api/v2` mutation is guarded before body parsing; test SDK verifier is injected, not live Firebase. Production Admin composition is wired with backend startup in 3.2.
- **Tests:** Parameterized HTTP tests against every mutation for missing, malformed, invalid, and expired tokens; valid-token success; forged identity rejection; no writes/signatures/events on rejection; server credential-error classification. Token refresh/logout are tested in 2.3. Label injected verifier tests separately from later live Firebase checks.

### 2.2 Implement Post model and deterministic feed/delta reads

- **Status:** Done.
- **Dependencies:** 1.3, 2.1.
- **Acceptance criteria:** Mongoose 8 Post schema matches 1.1, uses `timestamps: true`, validates required fields, and serializes canonical `_id`. Create a main-feed index beginning with `{ createdAt: -1 }`, with `_id` tie-breaking as appropriate; list newest first. Define delta/version ordering separately where needed so equal timestamps, pagination boundaries, and concurrent arrivals are handled without gaps. Persist idempotency/correlation data and media ownership metadata without storing media binaries in MongoDB. Expose bounded, validated feed/delta reads with the agreed access policy.
- **Evidence:** Mongoose model/repository and public read routes implemented. Actual mongod 8.2.6 disposable Replica Set tests verify schema/indexes/timestamps, cross-connection reload, snapshot/tie ordering, 8 concurrent retries -> one post/one revision, and complete delta paging. Typecheck/lint and 16/16 backend tests passed.
- **Tests:** Real disposable MongoDB integration tests for persistence after reload, generated timestamps, actual indexes, newest-first order, equal timestamps, pagination overlap, cursor validation, delta recovery, and retry uniqueness. Record any Replica Set requirement rather than silently using an in-memory substitute as MongoDB evidence.

### 2.3 Integrate client Firebase lifecycle

- **Status:** Done.
- **Dependencies:** 2.1; upload UI authorization now provided.
- **Acceptance criteria:** Wire modular client sign-in, current-token Bearer requests, auth listener disposal, refresh, and logout clearing of user state.
- **Evidence:** Lazy modular Firebase adapter, validated sign-in panel, generation-bound current/forced-refresh token access, immediate local logout invalidation and listener cleanup. Typecheck/lint/build and four component tests passed. Tokens are never copied to custom storage. Live Firebase sign-in remains unverified.
- **Tests:** Client auth lifecycle, refresh, listener cleanup and logout; live sign-in belongs to 6.1.

## 3. Media and post creation

### 3.1 Implement authenticated short-lived media signing

- **Status:** Done.
- **Dependencies:** 2.1, 2.2.
- **Acceptance criteria:** Exact `POST /api/v2/media/sign` issues short-lived Cloudinary signatures or S3/R2 presigned uploads using supported SDKs. Prefer the compatible S3 FormData POST candidate, subject to 1.1. Bind server-generated object identifiers to the authenticated UID, restrict type/size and destination, return expiry and validated upload instructions, and apply body/rate limits and allowed origins. Credentials remain server-only; configure storage CORS for the actual browser transport. No media upload through GridFS.
- **Evidence:** Exact signing route, native FormData-compatible S3 SDK policy, issued-upload persistence, 120-second expiry, UID/body/rate/origin boundaries, immutable-version metadata adapter. Typecheck/lint and 19-test backend suite passed; after strengthening the signing tests, targeted media tests passed 3/3. No live bucket configuration was changed or claimed.
- **Tests:** HTTP 401 without valid auth; invalid metadata rejected; allowed request gets the documented expiry and destination; policy fields enforce size/type/ownership; credential values absent from responses/logs. Check SDK policy interoperability locally without changing signing algorithms. External bucket CORS/versioning and live upload acceptance are separate prerequisites in 6.1; do not claim them from local tests.

### 3.2 Persist only verified uploads and publish committed posts

- **Status:** Done.
- **Dependencies:** 2.2, 3.1.
- **Acceptance criteria:** Post creation validates text and upload reference, verifies uploaded object existence/type/size and actor ownership, and persists metadata with server identity/timestamps. Return canonical `_id` and correlation data. Repeated/concurrent retries create one post. Publish only persisted posts; a realtime publication failure must not cause duplicate writes on retry. Choose a recoverable publication strategy and expose sync failure honestly.
- **Evidence:** Owned/versioned upload verification, idempotent post creation, post-commit publication port and pending recovery, strict HTTP mutation, validated runtime configuration and real Firebase Admin/S3/Mongoose composition implemented. Typecheck/lint/build and 27/27 backend tests passed after correcting the configuration failure recorded in the AI audit. Concrete Pusher transport follows in 5.1.
- **Tests:** Reject foreign/unissued URLs, incomplete/missing objects, mismatched metadata, forged author/timestamps, malformed payloads, and duplicate concurrent writes. Verify one stored post and no event before persistence; simulate storage/database/Pusher failures and retries. Test actual database adapter separately from fake storage/publisher tests.

### 3.3 Build FormData upload with real progress and cancellation

- **Status:** Done.
- **Dependencies:** 1.3, 2.1, 3.1, 3.2.
- **Acceptance criteria:** Composer validates inputs, requests signing, builds native `FormData`, and sends the file directly to the approved provider. Use actual upload byte events, for example `XMLHttpRequest.upload.onprogress`, to expose accessible progress; use an indeterminate state when total bytes are unknown. Do not fake progress with timers or equate transferred bytes with successful post persistence. Handle expiry, storage failure, cancel/retry, file replacement, and logout; dispose listeners/requests and revoke preview object URLs. Never forward the Firebase Bearer token to the storage origin.
- **Evidence:** All child tasks 3.3.1?3.3.3 are complete; signature-expiry metadata/client renewal, file rejection, unauthorized signing, native byte progress, optimistic rollback/retry and cancellation were verified with the boundaries recorded in `verification/direct-upload.md`. No live-provider acceptance is claimed.
- **Tests:** Unit tests for FormData fields/file, byte-to-progress mapping, unknown totals, and abort/error cleanup. Browser tests inspect the multipart request and header boundary, throttle an actual local upload transport to observe intermediate progress, and verify cancellation/retry. Report local transport evidence separately from live-provider progress.

### 3.3.1 Implement authenticated direct-upload transport and expiry checks

- **Status:** Done.
- **Dependencies:** 2.3, 3.1, 3.2.
- **Acceptance criteria:** Validate files and responses; obtain a current Firebase token only for the fixed application API; send native FormData by XHR directly to an allowlisted HTTPS storage origin without authorization/cookie headers; report real byte progress and indeterminate totals; reject expired policies before sending; clean up on every terminal path. Retain SDK signing and existing server guards unchanged unless a functional issue is found.
- **Evidence:** `client/upload/api.ts`, `direct.ts`, and transport tests implement fixed authenticated API paths, one forced-refresh retry, strict file/response validation, HTTPS storage allowlist, native FormData, real/indeterminate progress, expiry renewal and terminal cleanup. Typecheck/lint and 13/13 component/transport tests passed. Native browser transport follows in 3.3.3.
- **Tests:** Unit tests cover valid/invalid files, multipart fields, origin restrictions, expiry and refreshed signing, 401 handling/token refresh, byte/unknown-total progress, success/error/timeout/abort, and no Firebase token on storage requests. SDK expiry and unauthorized backend tests remain required.

### 3.3.2 Implement optimistic upload state, rollback and idempotent retry

- **Status:** Done.
- **Dependencies:** 3.3.1.
- **Acceptance criteria:** Insert a stable temporary post immediately; reconcile by mutation ID/canonical `_id`; remove failed optimism from the feed while retaining an explicit failed draft for retry. Retry storage failures with a new signing policy; retry ambiguous post saves with the same upload/mutation IDs and frozen text. Cancel/logout/unmount abort requests and revoke previews; late completions cannot revive cleared state or overwrite an acknowledged post.
- **Evidence:** `client/upload/controller.ts` and seven controller tests implement immutable retry drafts, stable temporary IDs, transfer/save checkpoints, canonical deduplication, rollback, cancellation and preview/request disposal. Typecheck/lint and 20/20 client tests passed. Composer and actual network verification remain 3.3.3.
- **Tests:** Deterministic controller tests cover upload/save failure, lost acknowledgement, retries, repeated or early canonical deliveries, cancellation, account switch, cleanup and invalid input without side effects.

### 3.3.3 Integrate accessible composer/cards and verify browser uploads

- **Status:** Done.
- **Dependencies:** 3.3.2.
- **Acceptance criteria:** Expose validated file/caption/alternative-text inputs, real progress, clear uploading/saving/published/failed states, cancel/retry controls and responsive optimistic cards. Validation errors are associated with fields and announced. Verify the actual browser FormData transport through isolated local API/storage fixtures with throttled upload networking; distinguish those fixtures from live Firebase/S3/Pusher.
- **Evidence:** Responsive composer/cards, accessible field errors/progress/actions, lifecycle disposal, and isolated HTTPS browser fixtures are implemented. Typecheck/lint/build, 22/22 client tests, 30/30 backend tests and 11/11 browser tests passed. See `verification/direct-upload.md` for actual boundaries and expected failure diagnostics. Live Firebase/S3/Pusher remain unverified.
- **Tests:** Component checks for validation, semantics, keyboard controls, optimism/rollback/retry and account cleanup; browser checks for intermediate byte progress, multipart headers/body, no Firebase header at storage, unauthorized signing, expiry renewal, save/upload failure and retry, cancellation, 320/390/768/1440px layouts and console diagnostics. Preserve actual verification results; no live cloud acceptance is inferred.

## 4. Interactive social interface

### 4.1 Create the incident Stories carousel and responsive shell

- **Status:** Done.
- **Dependencies:** 1.3, 2.1, 2.2.
- **Acceptance criteria:** Display an interactive incident Stories carousel and newsfeed shell for #JusticeForHimassTanVuu with explicit loading/empty/error states. Provide semantic previous/next/select controls, an announced current item, keyboard navigation, touch support, and preserved focus. Avoid automatic motion, or supply pause and reduced-motion behavior if introduced. Label illustrative incident content accurately. Support narrow/mobile/tablet/desktop screens.
- **Evidence:** Responsive three-column shell, original local SVG demo artwork, semantic story strip, native viewer with boundary focus guards, announced selection and non-autoplay navigation implemented. Typecheck/lint, 27/27 client tests and three targeted browser tests passed after correcting a keyboard boundary issue recorded in the AI audit. Backend feed states follow in 4.2.
- **Tests:** Keyboard and pointer interaction tests for selection and boundaries, focus return for any viewer dialog, accessible names/states, reduced motion, empty/error data, and overflow at 320, 390, 768, and 1440 CSS pixels.

### 4.2 Build accessible post cards and optimistic feed state

- **Status:** Done.
- **Dependencies:** 2.2, 3.2, 3.3, 4.1.
- **Acceptance criteria:** Integrate the upload optimism/cards supplied by 3.3.2/3.3.3 into the full newsfeed. Render semantic article cards with meaningful media alternatives, author/time/content, semantic buttons, and `aria-pressed` on actual toggle controls. Use stable `_id` React keys for canonical posts, with a stable client-generated temporary `_id` and correlation ID for pending entries; never use array indices. Display optimistic posts immediately with pending/uploading/saving states, then reconcile into exactly one canonical post. Failures roll back or expose an accessible failed/retry state without losing the draft or duplicating posts. Keep newest-first order and local interactions coherent across updates.
- **Evidence:** Validated public feed adapter, cancellable snapshot-pagination hook, stable keyed post cards with local Like/Save, separate fictional/backend sources, pre-upload media preview and upload-controller reconciliation integrated. Typecheck/lint, 32/32 client tests and 17/17 browser tests passed. Browser cases verified real backend pagination, reload persistence, failure/retry and existing upload regression with isolated MongoDB and explicit identity/storage fixtures.
- **Tests:** Delayed creation shows a pending card before completion; API success replaces it once; failure/abort/retry preserves defined state. Test acknowledgement-before-event and event-before-acknowledgement, concurrent drafts, repeated responses, and keyboard `aria-pressed` changes. Fail tests on React key warnings and unintended console warnings/errors.

## 5. Pusher delta synchronization

### 5.1 Publish and authorize feed events

- **Status:** Done.
- **Dependencies:** 2.1, 2.2, 3.2.
- **Acceptance criteria:** Implement agreed channel scope and schema-validated minimal post notifications (actual deltas come from REST) with `_id`, ordering/version information, and optimistic correlation data. Server alone publishes committed records. Authenticate private-channel authorization and enforce channel allowlists. Keep secrets server-only and handle publication failures with recovery via delta reads. Close publisher resources and any MongoDB Change Streams at shutdown; do not add Change Streams without documenting their deployment needs.
- **Evidence:** TLS/timeout-bounded Pusher SDK composition, allowlisted private-channel authorization, bounded identity/revision/correlation notifications, and HTTP-drain-before-provider-close behavior implemented. Typecheck/lint/build and 30/30 backend tests passed. No Change Streams or browser subscriptions are created; live delivery remains 6.1.
- **Tests:** Unauthorized channel auth returns 401, disallowed scope returns 403, forged client data cannot publish as another actor, payload excludes secrets, and failed publishing leaves a recoverable stored post. Test event schema, persistence-to-event mapping, and shutdown cleanup with injected dependencies; reserve live delivery for 6.1.

### 5.2 Synchronize deltas, reconnect, and dispose safely

- **Status:** Done (local implementation and verification; live provider checks remain blocked in 6.1).
- **Dependencies:** 2.2, 4.2, 5.1.
- **Acceptance criteria:** Reuse and adapt the shared Pusher lifecycle; subscribe/buffer and read with an explicit watermark strategy to close initial-load races. Merge deltas rather than refetching the whole feed on each event. On reconnect, request missed changes using the agreed cursor; define a bounded reset path when the cursor is no longer valid. Deduplicate by canonical `_id`, reconcile pending correlation IDs, reject stale versions, preserve ordering, and prevent concurrent sync races. Unbind handlers, unsubscribe, release connections, and abort reads on unmount/logout; survive React StrictMode effect replay without duplicate subscriptions.
- **Tests:** Duplicate/out-of-order/stale events; event during initial read; equal timestamps; API/event races; disconnect with missed posts; reconnect recovery and expired-cursor reset; malformed events; StrictMode mount/unmount/remount; late asynchronous acquisition after disposal; logout. Assert one visible canonical card per `_id`, no leaked listeners, and no stale state updates.

### 5.2.1 Implement validated delta synchronization engine

- **Status:** Done.
- **Dependencies:** 2.2, 4.2, 5.1.
- **Acceptance criteria:** Separate injected sync state machine from transport/UI; snapshot watermark followed by bounded delta pages, buffered/coalesced hints, ordered canonical merge, poll/reconnect recovery, one bounded invalid-cursor reset, cancellation and late-acquisition disposal. Do not advance from notification revisions or optimistic acknowledgements.
- **Tests:** API validation and deterministic engine tests for initial/event races, duplicate/stale/malformed notifications, ordered paging, errors/reset, polling and cleanup.

- **Evidence (5.2.1):** Typecheck, lint and 40/40 client tests passed. Seven new tests cover delta API boundaries, initial/in-flight event races, paging/order/watermarks, polling/reconnect, bounded reset, malformed batches and late-acquisition/read cleanup. Pusher 8.6.0 SDK installed for the next adapter task. No live provider used.

### 5.2.2 Integrate authenticated Pusher lifecycle and feed

- **Status:** Done.
- **Dependencies:** 5.2.1.
- **Acceptance criteria:** Lazy SDK, TLS private-channel auth with current Firebase token and one refresh, abort authorization on cleanup, unbind/unsubscribe/disconnect, StrictMode-safe session scope, accessible status, canonical optimistic reconciliation.
- **Tests:** Adapter auth/cleanup and StrictMode lifecycle tests; existing frontend regression, typecheck/lint/build.

- **Evidence (5.2.2):** Strict typecheck/lint, 44/44 client tests and build passed. Lazy Pusher SDK, current/forced Firebase authorization, aborted auth, complete handler/connection cleanup and StrictMode/source/logout lifecycle are covered by four additional tests. Feed canonical arrivals reconcile pending drafts; a reset clears obsolete published cache while preserving retry drafts. Live provider access is unavailable by user confirmation.

### 5.2.3 Verify two-browser realtime journeys locally

- **Status:** Done.
- **Dependencies:** 5.2.2.
- **Acceptance criteria:** Test-only realtime transport drives the production sync engine against real REST/MongoDB; test second-client delivery, repeated/out-of-order hints, reconnect, missed publication, initial-read race and logout disposal. Do not label fixture transport as live Pusher.
- **Tests:** Playwright plus existing auth/post/upload/Stories/accessibility suite and backend tests; preserve actual results and limits.

- **Evidence (5.2.3 / parent 5.2):** Typecheck/lint and 44 client tests passed; all 5 targeted Playwright realtime tests passed. Actual Pusher 8.6 SDK used a TLS local protocol fixture and production Firebase-guarded auth routes with fake identity/authorization, plus real REST/MongoDB. Verified two-context delivery, pre-ack optimistic reconciliation, duplicate hints without full refetch, subscription cleanup/logout, reconnect, real elapsed-time polling, initial-read race and one cursor reset. Realtime axe scan had zero violations; normal console collection was empty. The deliberate invalid-cursor 400 was retained/asserted. SDK queued-send cleanup and premature optimistic-test wait were corrected as recorded in the AI audit. No live Pusher result claimed.

## 6. Verification and handoff

### 6.1 Validate full user journeys and live services

- **Status:** Blocked for live services: user confirmed no HW1 Firebase/S3/Pusher configuration is available. Local verification is tracked in 6.1.1; no credentials or cloud acceptance are invented.
- **Dependencies:** 3.3, 4.1, 4.2, 5.2.
- **Acceptance criteria:** Complete the sign-in -> Stories interaction -> validated media upload with progress -> optimistic post -> persisted feed -> second-client Pusher delivery journey. Reload to confirm MongoDB persistence; disconnect and reconnect to confirm delta recovery; logout to confirm cleanup and denied mutations. Maintain a clear matrix of automated fixtures, disposable databases, and actual Firebase/storage/Pusher checks. No cloud deployment is implied by this task.
- **Tests:** Planned local commands: `npm run typecheck`, `npm run lint`, `npm test`, `npm run test:e2e`, and `npm run build`, to be declared in 1.2 before use. Run meaningful unit/API/browser suites, then two-browser live integration checks when configured. Capture actual commands, dates, service mode, results, and redacted evidence; record missing external access as blocked, not passed.

### 6.1.1 Run the complete local regression suite

- **Status:** Done.
- **Dependencies:** 5.2.3.
- **Acceptance criteria:** Clean lockfile install; all client, real-MongoDB backend and Playwright suites pass across auth, posts, uploads, Stories, real-SDK local WebSocket updates and accessibility. Verify build/typecheck/lint and capture exact service modes and counts.
- **Tests:** npm ci, typecheck, lint, client/backend/E2E suites and production build with isolated runtime/test databases. No live-service pass is inferred.

- **Evidence (6.1.1):** Clean npm ci installed 666 locked packages; typecheck/lint, 45 client tests, 30 real-MongoDB backend tests, 25 Playwright tests and production build passed. The first full browser run exposed the refresh/Like regression; fixed and the entire browser suite rerun successfully. Captured UTF-8 terminal transcripts (whitespace normalized only), including the failed run, are in `verification/realtime/*.txt`. Browser rejection diagnostics remain asserted. Live providers remain blocked by the user-confirmed lack of configuration.

### 6.2 Audit security, WCAG, responsiveness, console, and performance

- **Status:** Blocked for full live/content acceptance: browser Pusher and local quality leaves 6.2.1/6.2.2 are verified; live-provider checks (6.1) and actual uploaded-content accessibility review remain unavailable. Final standard Chromium 161 Performance targets are unmet (desktop 84, mobile 69); required Mongoose 8/driver audit still has two critical entries. See `verification/final-review.md`.
- **Dependencies:** 6.1.
- **Acceptance criteria:** Meet WCAG 2.2 AA through automated and manual checks, responsive layout, and zero console warnings/errors in normal verified flows in development and production. Inspect expected failure flows for accessible error handling and no unhandled exceptions; record intentional network rejection diagnostics explicitly. Target production Lighthouse 100/100/100/100 for Performance/Accessibility/Best Practices/SEO on applicable pages and mobile/desktop; record real scores and outstanding gaps. No hardcoded secrets, GridFS libraries, or dead `herokuapp.com` endpoints in HW1 application/configuration/dependency artifacts.
- **Tests:** Axe WCAG 2.2 AA scans plus keyboard, focus, contrast, zoom/reflow, target-size, and reduced-motion review. Responsive checks at 320/390/768/1440 pixels. Console/pageerror monitoring during real interactions without suppressing diagnostics. Inspect source, manifest and lockfile for prohibited libraries/endpoints and secret exposure; review auth and input boundary coverage. Preserve Lighthouse HTML/JSON with URL, configuration, tool version, and date; do not infer a score or WCAG conformance from build success.

### 6.2.1 Verify the implemented frontend

- **Status:** Done.
- **Dependencies:** 1.4, 4.1, 4.2.
- **Acceptance criteria:** Check WCAG 2.2 AA interface semantics, keyboard/focus/dialog behavior, contrast, touch targets, reduced motion and responsive reflow on implemented views; verify actual backend feed integration and auth/upload regression. Collect console diagnostics without suppression. Measure applicable production/demo Lighthouse categories toward 100/100/100/100 and record real results/limitations. User-authored time-based media and live provider content require separate content audits.
- **Tests:** Axe WCAG AA scans, actual browser keyboard and 320/390/768/1440px checks, initial/feed/error/empty/pagination/save/reconciliation workflows, production and development console observation, screenshots and preserved Lighthouse reports when run. Do not infer live cloud results or whole-platform conformance from fixture tests.
- **Evidence:** Typecheck/lint/build, 33/33 client tests, 30/30 backend tests and 20/20 Chromium browser tests passed. Seven axe scans report zero violations. Keyboard/focus, reduced motion, text resize/reflow/targets and normal-flow console checks passed. Production/demo Lighthouse: desktop 100/100/100/100; mobile 99/100/100/100, with remaining main-thread blocking disclosed. Before/final raw reports and screenshots are preserved; see `verification/frontend.md`. Broader task 6.2 remains blocked for live/content acceptance; browser Pusher is completed in 5.2.

### 6.2.2 Review final local requirements and production metrics

- **Status:** Done.
- **Dependencies:** 6.1.1.
- **Acceptance criteria:** Review every assignment requirement and source/dependency/configuration boundaries, rerun final production/demo console and Lighthouse audits, preserve fresh axe/screenshots, record unmet targets and unavailable slide/live/content evidence honestly.
- **Tests:** Automated evidence consistency, source/environment review, scoped diff, actual Lighthouse HTML/JSON and browser diagnostics; no universal content certification.

- **Evidence (6.2.2):** Final requirement matrix in `verification/requirements.md`; fresh eight axe scans report zero violations, final development/production demo console arrays are empty, and real-SDK normal browser flow diagnostics are empty. Lighthouse 13.9.1 final production/demo: desktop 100/100/100/100, mobile 97/100/100/100. Current HTML/JSON and screenshots preserved under `verification/realtime`; historical reports retained. Fresh production dependency audit confirms two critical required Mongoose/driver entries; incompatible major fix not applied. Source/configuration review found no secrets, GridFS-specific dependencies, dead Heroku endpoints, explicit any or suppression directives. Slide source still unavailable; live configuration absence was explicitly confirmed by user.

### 6.3 Finalize required documentation and evidence

- **Status:** Done.
- **Dependencies:** 6.1/6.2 outcomes recorded, including user-confirmed live blockers; completed local leaves 6.1.1 and 6.2.2.
- **Acceptance criteria:** Include `README.md`, `.env.example`, and exactly named `AI_Failure_Audit.md`. README records architecture, local reuse sources/adaptations, contracts and slide availability, actual setup/run/test commands, environment prerequisites, test modes, results and limitations. Environment example documents every public/server-only variable with placeholders; real credentials remain ignored. Audit records only observed AI failures, fixes, and verification, or states none observed. Update WBS statuses with actual evidence and blockers; retain honest unmet targets.
- **Tests:** Follow the documented clean setup and commands in HW1 when services are available; verify placeholder-only environment example, correct file names, evidence links, and no unsupported completion claims. Final scoped diff review and commit; do not rerun unrelated homework suites for this local task.

## Requirement coverage

| Mandatory requirement | WBS tasks |
| --- | --- |
| Follow requirements, inspect/reuse compatible prior code, respect homework boundaries | 0.1, 1.1, all scoped tasks |
| WBS before implementation; incremental verification, status updates, per-task commits | 0.1; execution rules above |
| React 19 `createRoot`, clean architecture, strict TypeScript, Zod for all inputs | 1.2, 1.3, 1.4 |
| Interactive incident Stories and newsfeed | 2.2, 4.1, 4.2 |
| WCAG 2.2 AA, semantic buttons, `aria-pressed`, stable `_id` keys | 4.1, 4.2, 6.2 |
| Native FormData upload, real progress, optimistic updates | 3.1-3.3, 4.2 |
| Pusher delta-sync, cleanup, duplicate prevention | 5.1, 5.2, 6.1 |
| Express 5, Mongoose 8 Post, `timestamps: true`, descending createdAt index | 1.2, 2.2 |
| Exact `POST /api/v2/media/sign`, short-lived allowed-provider signing | 1.1, 3.1 |
| Firebase v10+ Bearer authentication, all mutations protected, HTTP 401 | 2.1, 2.3, 3.1, 3.2, 5.1, 6.1 |
| No GridFS libraries or dead herokuapp endpoints; no hardcoded secrets | 1.2, 3.1, 6.2, 6.3 |
| Check Part 2 Slide 30 if available | 0.1, 1.1; unresolved source noted above |
| Responsive UI, zero console warnings, Lighthouse 100/100/100/100 target | 4.1, 6.2 |
| README, environment example, AI failure audit; never fabricate evidence | 6.1-6.3; execution rules above |

## Verification ledger

- **Planning step:** Rules and reusable source inspected; local slide/reference searches completed with the limitations stated in 0.1. Content and staged file review completed. An ad hoc document-structure check passed for all 16 task sections, required fields, valid dependency IDs, and all 15 implementation statuses remaining `Not started`; two preliminary checker attempts failed because of the checker's parsing/count assumptions, which were corrected. `git diff --cached --check` passed. These checks concern this document only.
- **Original planning step:** Application tests/builds/audits/live services were not run then. Later execution results follow below.
- Append actual commands, outcomes, evidence paths, limitations, and completed task IDs here or in linked verification notes during authorized implementation. Record commit references in subsequent entries or use `git log` by WBS ID; never invent commit hashes in advance.

- **WBS 1.1:** Local contracts and README scope reviewed against the supplied requirements; no slide conformance claim. Documentation diff check passed before commit.

- **Scope refinement:** Split shared/backend validation (1.3) from client wiring (1.4), and server Firebase verification (2.1) from client lifecycle (2.3). External S3 policy/CORS/versioning acceptance is tracked with live services in 6.1. These changes preserve all original criteria while allowing backend-only task completion.

- **WBS 1.2 (2026-12-21):** Clean `npm ci --no-audit --no-fund`, `npm run typecheck`, `npm run lint`, `npm test` (1/1), `npm run test:client` (1/1), `npm run build`, and production `npm run test:e2e` (1/1) passed with Node 24.12/npm 11.21.3. Runner emitted environment NO_COLOR/FORCE_COLOR warnings; browser warning/error collection was empty. Production `npm audit --omit=dev` reported 2 critical entries, disclosed in README. No full UI or live service acceptance claimed.

- **WBS 1.3:** Shared strict Zod input/output/event schemas and canonical cursor codec completed. Typecheck, lint and `npm test` passed (7/7); no browser form validation claim.

- **WBS 2.1:** Typecheck/lint and `npm test` passed (11/11). Parameterized HTTP checks cover all planned mutation URLs, missing/malformed/invalid/expired tokens before parsing/side effects, revoked/disabled credentials, 503 outages, verified identity, restricted origins and sanitized async errors. Live Firebase and client lifecycle remain unverified.

- **WBS 2.2:** Typecheck/lint and `npm test` passed (16/16). Database tests launched a real isolated mongod 8.2.6 Replica Set using the existing executable through `MONGOMS_SYSTEM_BINARY`; no previous-lab code or database was modified. Transactions, physical indexes, canonical DTOs, HTTP query validation, persistence and delta ordering were verified. Production still requires a configured Replica Set/Atlas.

- **WBS 3.1:** `npm run typecheck`, lint, and 19/19 then-existing backend tests passed; final targeted `node --import tsx --test tests/media.test.ts` passed 3/3 after adding version/404/403 adapter coverage. SDK policy checks use explicit test-only credentials without network storage; metadata checks use a fake HTTP transport; issued metadata persistence uses real MongoDB. External S3 CORS/versioning and actual uploads remain for 6.1.

- **WBS 3.2:** Typecheck, lint, build, and `npm test` passed (27/27). Real MongoDB HTTP journey: six concurrent create requests produced one 201 and five 200 responses, one persisted post, pending status during injected publisher failure, delta recovery, and publication on identical retry. Port tests cover ownership/expiry/MIME/size, immutable URL identity, write failure/no event, and invalid HTTP payloads before side effects. Startup failure is sanitized. Live providers remain unverified.

- **WBS 5.1:** Final typecheck, lint, `npm test` (30/30) and build passed. Tests cover unauthorized/forbidden channels, JSON/form parsing and limits, schema-validated bounded publishing, sanitized provider failures, persisted delta recovery and HTTP draining before resource release. A test initially used a newer Promise API than the declared TS library; it was corrected and verification rerun. No live realtime delivery was tested. Source/manifest/lockfile scan found no GridFS references, dead herokuapp endpoints, explicit `any`, or TypeScript suppression directives. Tracked environment example contains placeholders; no local secret files are tracked.

- **Upload scope refinement:** 3.3 is divided into transport (3.3.1), optimistic state (3.3.2), and composer/browser verification (3.3.3), each tested and committed separately. Auth prerequisite 2.3 is now authorized. Remaining Stories/filter validation (1.4), full newsfeed integration (4.2), and browser Pusher (5.2) remain pending; no features are dropped.

- **WBS 2.3 (direct-upload prerequisite):** Strict typecheck, lint, `npm run test:client` (4/4), and build passed on the existing isolated Node 24.12/npm 11 runtime. Tests verify credential rejection before SDK calls, refresh, late-token rejection, StrictMode subscription disposal and late adapter acquisition. No live Firebase account was used.

- **WBS 3.3.1:** Typecheck, lint and `npm run test:client` passed (13/13). New transport checks use a fake XHR event target and injected fetch: no storage API tokens/headers are set, policy expiry is checked before send, expired instructions are renewed once, invalid files/destinations send nothing, and success/failure/abort listeners clean up. Actual network byte progress and external provider acceptance are not inferred from those unit tests.

- **WBS 3.3.2:** Typecheck, lint and `npm run test:client` passed (20/20). Controller tests verify immediate stable optimism, failed-transfer rollback/retry, lost-save acknowledgement with no re-upload and unchanged IDs/text, acknowledgement/event ordering, cancellation, stale completion/progress rejection, validation before side effects and disposal/revocation. A lint-only fixture issue was corrected and recorded in the AI audit.

- **WBS 3.3.3 / parent 3.3:** Strict typecheck, lint, 22/22 client tests, 11/11 Chromium browser tests, 30/30 backend tests and production build passed. Browser integration used actual native FormData/XHR over isolated HTTPS origins and production Express services against real mongod 8.2.6, with explicit fake identity/storage. Intermediate network-throttled progress, no storage Bearer/cookie headers, 401/expiry handling, invalid-file rejection, post-commit failure without duplicates, retry/cancel/logout and responsive keyboard behavior passed. Normal-flow console collection was empty; expected failure-resource diagnostics were retained/asserted. See `verification/direct-upload.md`. External cloud verification and full social/quality tasks remain pending.

- **Final upload verification refinement:** Added warning/error collection to native cancellation/logout browser cases; targeted rerun passed 2/2 with empty diagnostics. Typecheck/lint passed again. The successful upload case already asserted an empty console; deliberately failing HTTP cases retain their expected resource diagnostics.

- **Frontend scope refinement:** Remaining control/demo validation is 1.4; Stories/shell is 4.1; post cards and REST feed integration reuse the upload controller in 4.2; frontend-specific quality evidence is 6.2.1. Parent 6.2 and live/Pusher tasks remain pending where their wider criteria are not verified. Demo and backend feeds will remain explicitly separated; local Like/Save actions do not invent server mutation APIs.

- **WBS 1.4.1:** Split validation contracts/data from their feature wiring (1.4.2) so each leaf can be verified incrementally. Typecheck, lint and the client suite passed (25/25); no interface or live backend behavior is claimed for schemas alone. Parent 1.4 remains in progress until wiring is verified.

- **WBS 4.1:** Typecheck/lint and 27/27 client tests passed. Final Stories/setup browser rerun passed 3/3: native open/close, Arrow navigation, Tab/Shift+Tab wrapping, Escape/focus return, reduced-motion layouts and 320/390/768/1440px overflow checks. First browser run exposed a focus-boundary failure; it was fixed rather than weakening the assertion. Source data and artwork are fictional and local; no story API is invented.

- **WBS 4.2:** Typecheck/lint, 32/32 client and 17/17 browser tests passed. Demo interactions make no API read; community GET reads use real cursor pagination, refresh without duplicates, preserve pressed state and show explicit errors/empty states. Preview removal makes no signing call; a newly created post appears once after refresh and remains readable after page reload. Existing progress/expiry/auth/rollback/cancel/logout tests passed against the integrated frontend. Expected failure-resource diagnostics remain recorded; successful interaction collections were empty.

- **WBS 1.4.2 / parent 1.4:** Validated control wiring reviewed; typecheck/lint and 33/33 client tests passed. Inputs beyond native maxlength are rejected by Zod with associated field feedback and no read/mutation effect. Auth/composer checks remain reused; local boolean actions and strict data/response parsing do not introduce unvalidated server writes.

- **WBS 6.2.1:** Strict typecheck/lint/build, 33 client, 30 backend and 20 browser tests passed on Node 24.12/npm 11. Seven axe scans found no violations after accessible-name corrections; no rules were disabled. Desktop/mobile screenshots reviewed. Development and production demo interactions recorded no console warnings/errors. Lighthouse 13.9.1 production desktop 100/100/100/100, mobile 99/100/100/100; mobile performance target remains unmet and raw before/final evidence is retained. Source/manifest/lockfile review found no GridFS or dead Heroku endpoints, explicit `any` types or TS suppression directives; tracked environment example remains placeholders. No live cloud, Pusher browser sync or whole-platform WCAG certification is claimed. Full evidence and reproduction: `verification/frontend.md`.

- **WBS 6.3:** README rewritten for the completed realtime architecture, exact setup/environment/proxy/provider requirements, fresh 45/30/25 results, actual SDK fixture boundaries, measured 100/100/100/100 desktop and 97/100/100/100 mobile scores, critical dependency findings and user-confirmed live blockers. Required filenames, relative evidence links, placeholder-only environment tracking and transcript/axe counts were checked; scoped diff/whitespace review passed. All implementation/local verification tasks are Done. Only full live/content acceptance parents 6.1 and 6.2 remain Blocked with explicit reasons; no result was fabricated.

## 6.4 Final Lighthouse optimization and independent review

### 6.4.1 Capture fresh production baseline

- **Status:** Done.
- **Dependencies:** 6.3.
- **Acceptance criteria:** Read governing rules/current requirements/history; build production and capture new unfiltered desktop/mobile Lighthouse JSON/HTML and console results without overwriting prior evidence; inspect actual actionable diagnostics and bundle composition.
- **Tests:** Typecheck/build, real desktop/mobile audits and report consistency; record tool/version/device/scope and any failures.

### 6.4.2 Optimize actionable frontend bottlenecks

- **Status:** Done (optimizations and regressions complete; performance target remains unmet and recorded).
- **Dependencies:** 6.4.1.
- **Acceptance criteria:** Reduce measured critical-path work and fix actionable audit issues without dropping React 19 createRoot, strict Zod validation, auth/upload/realtime/Stories functionality or accessibility. Preserve any unmet target honestly.
- **Tests:** Fresh production Lighthouse both devices, typecheck/lint/build and meaningful complete client/backend/Playwright regression; retain before/after artifacts and actual counts.

### 6.4.3 Final rules, requirement, security and history audit

- **Status:** Done.
- **Dependencies:** 6.4.2.
- **Acceptance criteria:** Review all requirements and Git task history; finalize README/WBS and AI_Failure_Audit.md with observed failures, causes, affected paths, corrections, executed verification and actual scores/limits. Keep live-service/content/slide/dependency blockers explicit.
- **Tests:** Security/dependency/source review, evidence/link consistency, Git scope/history/status and final checks appropriate to changes; commit only HW1.

- **WBS 6.4.1:** Production build/typecheck and fresh Lighthouse 13.9.1 desktop/mobile runs completed. Both scored 70/100/100/100; TBT was 2130ms desktop and 9370ms mobile, predominantly unattributed Other work, unlike earlier historical runs. Main entry is 359.10KB (109.50KB gzip). Reports also identify 59KiB unused JavaScript and undiscoverable/non-prioritized Story LCP assets. JSON/HTML and empty demo console observations are retained under `verification/performance-before`. The audit helper now accepts validated before/after output names so historical evidence is not overwritten. Attribution is a measurement finding, not an invented application root cause.

- **WBS 6.4.2:** Retained Zod Mini with full runtime constraints, lazy signed-in upload tools and separate media/draft views, production-only high-priority Story preloads, small inline critical stylesheet and generated CSP hashes. Entry reduced 359105 -> 290672 bytes (19.06%). LCP discovery, image delivery and render-blocking audits pass. Final strict typecheck/lint/build, 45 client, 31 backend and 25 Playwright tests passed, including new malformed-URL non-throwing validation cases; eight axe scans have zero violations. Default Chromium 161 final scores: desktop 84/100/100/100, mobile 69/100/100/100. Standard target is not achieved; large native/GPU-correlated stalls persist. Separate intermediate controls (Chrome 159: 100/73 Performance; software-renderer mobile: 99) are not substituted for final default scores. Rejected raster/gradient and encoding candidates, preload warnings, trace and all before/after reports are preserved; no repeated best score is selected. Final reports, logs and build/CSP verification: `verification/performance-after`; diagnostic controls have separately named directories. Detailed incident/root-cause and remaining-acceptance handoff follows in 6.4.3.

- **WBS 6.4.3:** Reviewed project rules, every HW1 requirement and scoped Git history. Rules commit e3f0cba precedes planning 51b9489, contracts d6c8fb7 and setup c07f21b. Expanded AI_Failure_Audit.md with actual failures, causes, affected paths, fixes, current passing 45/31/25 tests, failed/rejected attempts, full measured profile distinctions and remaining limits; preserved historical narrative separately. README and final requirement review now reference current default 84/100/100/100 desktop and 69/100/100/100 mobile, 19.06% smaller entry, CSP integration and all evidence. Fresh production audit confirms two critical required Mongoose/driver findings; registry confirms installed 8.24.15 is latest published Mongoose 8, while offered fix is incompatible major 9. Source/config/environment scans, exact report/build identity, evidence counts, required filenames, document links and whitespace/scope checks passed. All local leaves are Done; live/content acceptance and the Performance target remain explicitly unresolved. No claim of complete production readiness, universal WCAG or all-four-100 success is made. Final handoff: `verification/final-review.md`.

## 6.5 Final handoff revalidation

- **Status:** Done.
- **Dependencies:** 6.4.3.
- **Acceptance criteria:** Recheck the governing rules, all supplied HW1 requirements, existing incident evidence, Git ordering/scope and security/accessibility boundaries; refresh README/AI audit/WBS with this confirmation run's actual outcomes. Preserve prior Lighthouse reports and clearly distinguish retained measurements from newly executed checks. Do not claim live-service or all-content acceptance.
- **Tests:** Full typecheck/lint/client/backend/Playwright/build checks, production dependency audit, source/environment/history review, retained Lighthouse/build/evidence consistency, document links and scoped staged diff. Save fresh transcripts and axe results without replacing historical reports; commit HW1 only.

- **Evidence (6.5):** Unchanged application at fc840b3 passed fresh typecheck/lint/build, 45 client tests, 31 backend tests and 25 Playwright tests. Eight fresh axe reports have zero violations; seven incomplete contrast classifications are retained with a separate computed-color/stacking review (13 pairs, minimum 6.52:1). Source/environment scan and Git rules -> WBS -> contracts -> setup ancestry checks passed; original planning document verified. Production dependency audit still has two critical Mongoose/driver findings and registry still lists installed 8.24.15 as latest Mongoose 8. Rebuilt entry/CSP manifest match the retained artifact/report references. Lighthouse was not rerun: 84/100/100/100 desktop and 69/100/100/100 mobile remain saved prior-review measurements. No new application failure was observed; existing incident/root-cause history is preserved. README/contract wording clarifies incomplete full acceptance and video-caption workflow/content limits. Required files, documentation links, scope and whitespace checks passed. Fresh evidence and remaining blockers: `verification/revalidation.md`; all external/full-content acceptance blockers remain open.

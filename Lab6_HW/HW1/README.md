# HW1: #JusticeForHimassTanVuu

Just Together is a responsive React 19 social-media application with fictional Stories, a keyboard-accessible viewer, demo/community newsfeeds, searchable post cards, local Like/Save controls, Firebase authentication, media previews and direct uploads with actual byte progress. Express 5/Mongoose 8 provide authenticated signing/post creation, deterministic cursor pagination, durable deltas and private Pusher authorization/publication.

The implemented features pass the recorded local checks. **Full HW1 acceptance remains incomplete**: live Firebase/S3/Pusher verification lacks configuration, Performance targets remain unmet, and dependency/content-accessibility limits remain. The latest [handoff confirmation](verification/revalidation.md) links fresh checks; the [rules and requirement review](verification/final-review.md) preserves the full coverage matrix and Lighthouse evidence. [WBS](TASK_DECOMPOSITION.md), [contracts](CONTRACTS.md) and [AI failure audit](AI_Failure_Audit.md) are maintained separately. Part 2 Slide 30 was not found; no conformance to an unseen contract is claimed.

## Run locally

Use Node.js **24.12+**, npm **11**, and the package's committed lockfile. The selected Firebase packages need the newer Node runtime; repository-wide Node 22.12 is insufficient. Commands below run inside `Lab6_HW/HW1`.

```powershell
npm ci
npx playwright install chromium
# The fictional demo works without cloud configuration:
npm run dev
```

For authentication, uploads and live Pusher, create an ignored configuration file and replace its placeholders with your own resources:

```powershell
Copy-Item .env.example .env
# Configure ignored .env; restart Vite after changing public build variables.
npm run dev
# In a separate terminal:
npm run dev:server
```

Vite serves port 5173 and proxies `/api` to the backend on port 4001. `npm run build` emits the frontend to `dist/client` and compiled server to `dist/server`; `npm start` runs the compiled backend. `npm run preview` serves only frontend assets. Production needs a reverse proxy/static host for the frontend/API and valid HTTPS. No deployment or cloud resources were created.

## Configure services

`.env.example` documents all required settings and placeholders. Every `VITE_*` value is public and embedded in the browser build. Keep privileged credentials in ignored files/runtime identity, never public build settings.

| Service | Setup |
| --- | --- |
| MongoDB | Set `MONGODB_URI` to a Replica Set/Atlas, including for single-node development. Transactions serialize post revisions and idempotent creation. Startup prepares indexes. Never run tests against production data. |
| Firebase | Set server `FIREBASE_PROJECT_ID` and Application Default Credentials, preferably workload identity; `GOOGLE_APPLICATION_CREDENTIALS` may point to an ignored local credential file. Set the three public `VITE_FIREBASE_*` fields. Enable Email/Password and provision accounts using your account-management process. The application provides sign-in/sign-out. The production backend rejects auth-emulator configuration. |
| S3/CDN | Set `AWS_REGION`, `S3_BUCKET`, `CDN_BASE_URL` and server credential-chain settings. Enable bucket versioning, restrict the signing/inspection role, and serve/cache the exact committed `versionId` through your CDN. Bucket CORS must allow the frontend origin and POST/required headers. Set public `VITE_MEDIA_UPLOAD_ORIGINS` to exact approved HTTPS storage origins, comma-separated, without paths/wildcards. |
| Pusher | Set server `PUSHER_APP_ID`, `PUSHER_KEY`, `PUSHER_SECRET`, `PUSHER_CLUSTER`; set public `VITE_PUSHER_KEY`/`VITE_PUSHER_CLUSTER` to the same app's public key/cluster. The browser uses TLS and the Firebase-guarded `POST /api/v2/pusher/auth` custom authorizer. Only `private-justice-feed` is authorized. No client events are used. |
| HTTP | Configure `HOST`, `PORT`, exact `CLIENT_ORIGIN`; optional public `VITE_API_BASE_URL` is blank for same-origin/proxied API calls or a trusted HTTPS API origin. Loopback HTTP is permitted only for local development. |

Firebase's modular SDK manages persistence/token renewal. The app does not copy tokens to custom storage. API requests obtain a current token bound to the expected account and refresh once after HTTP 401; Pusher authorization uses the same lifecycle. All backend mutations reject invalid/missing credentials with 401 before parsing/side effects; an identity-service outage returns 503. Storage receives only native signed FormData fields/file, with credentials disabled and no manually set multipart headers. Provider secrets stay server-side.

## Feeds, uploads and synchronization

The default **Demo feed** and Stories use invented people/events and original local SVG artwork. Demo interactions make no application API reads and never seed the database. **Community feed** is a separate real API source with loading/empty/error/retry, refresh and Load more states. It never substitutes fictional posts after a backend error. Search filters loaded records; Like/Save are local view state, with semantic pressed buttons and no invented backend counts. Stories do not autoplay and support keyboard navigation, Escape and focus restoration.

Posting requires a valid sign-in. JPEG/PNG/WebP/MP4 files up to 10 MiB, captions and descriptions are Zod-validated. The server issues a 120-second S3 presigned POST, owns the object identity, verifies stored size/type/version and persists only verified media. The browser refuses near-expired instructions, renews once, previews selected media and uses actual XHR byte events, including an indeterminate state for unknown totals. Upload transfer completion and post persistence are separate states.

Each optimistic draft retains its file, frozen text, upload checkpoint and mutation ID. Transfer errors request fresh permission on Retry; once transfer finishes, save retries preserve the same upload/mutation IDs. Failed/cancelled drafts move to a retry area. Cancellation during saving may leave a committed post, so Retry checks the original identity. Canonical arrivals reconcile by `_id`/revision and matching mutation/account IDs, including events arriving before HTTP acknowledgement. File URLs and requests are released on discard/reconciliation/logout/account switch/unmount. Up to five drafts may be retained for retry.

Signed-in Community feed owns one lazy Pusher lease. Notifications contain only validated identity/revision hints. The initial REST snapshot supplies the applied watermark; subsequent delta pages recover arrivals during loading. Event hints, subscription success/reconnect and a **15-second poll** request deltas. Neither notification revisions, pagination watermarks nor upload acknowledgements advance the applied cursor. Deltas merge by canonical `_id`, reject stale/invalid ordering and retain newest-first order. Reads are serialized/coalesced; each batch is capped at 20 pages of 50. One `INVALID_CURSOR` response may reset the snapshot/cache per session; repeated invalidation requires explicit Refresh to obtain a new session. Refresh preserves local pressed state for retained cards.

Polling continues during a lost/unconfigured socket and for signed-out public reads; status text distinguishes a connected live channel from periodic checks. Publication occurs only after commit and is best effort: `realtime: pending` does not undo persistence. Identical retries republish without another post, and polling recovers missed publications. This is not an exactly-once delivery guarantee. Logout/source changes/refresh/unmount abort feed/auth reads, clear polling, unbind handlers and unsubscribe. The owning socket disconnects on the next timer turn after the SDK's queued unsubscribe send, preventing closing-socket warnings. Late acquisitions/callbacks are discarded safely under StrictMode.

The backend limits signing to 30/minute/user, creation to 60/minute/user and channel authorization to 120/minute/user. Rate stores are process-local; multiple instances require a shared store and explicit trusted-proxy configuration. No arbitrary forwarded IP headers are trusted. Timeouts, body limits, restricted CORS and sanitized failures protect service boundaries. No GridFS-specific library, dead Heroku endpoint or uploaded binary storage in MongoDB is used.

## Tests and actual results

```powershell
npm run typecheck
npm run lint
npm run test:client
npm test
npm run test:e2e
npm run build
# After build, with ports 4173/4176 free:
node --import tsx tests/fixtures/audit-frontend.ts performance-after
```

Backend/browser tests launch isolated real mongod Replica Sets; optionally set `MONGOMS_SYSTEM_BINARY` to an existing executable and `MONGOMS_VERSION` to its matching version, for example `8.2.6`. Only the executable is reused. Tests do not load `.env` or connect to application databases/cloud providers. Browser fixtures need OpenSSL on PATH or Git for Windows at `C:/Program Files/Git/usr/bin/openssl.exe`; they generate an ignored one-day certificate in `.cache/test-tls` and use loopback HTTPS ports 4174/4175. Certificate relaxation is confined to test contexts.

The browser fixture uses production React/Express services and real MongoDB, with fake Firebase identity/local FormData storage. Realtime scenarios run the **actual Pusher JavaScript SDK** against an isolated TLS protocol server and a test-only channel authorization result. They verify two-browser delivery, pre-ack optimistic reconciliation, duplicates, missed publication, real elapsed-time polling, reconnect, initial-read races, bounded reset and cleanup. Production never imports fixture code. This is local integration evidence, not live Firebase/S3/Pusher acceptance.

Final verification on **2026-12-21** passed clean `npm ci`, strict typecheck, lint, **45 client tests, 31 backend tests, 25 Playwright tests**, and build. Eight axe WCAG AA scans found zero violations; keyboard/focus, 200% text resize, responsive reflow/targets and reduced-motion checks passed. Normal verified development/production demo and local realtime flows logged zero browser warnings/errors. Deliberate 400/401/403/503 resource diagnostics and terminal dependency/color warnings are retained, not suppressed.

The subsequent confirmation of unchanged application commit `fc840b3` reran typecheck, lint, all **45/31/25** suites and build successfully. Eight fresh axe reports again contain zero violations; seven incomplete color-contrast results are retained, with computed-color/stacking follow-up recorded separately. No new application failure was observed. The clean install and Lighthouse runs above/below belong to the earlier review; they were not rerun or relabelled as fresh in this confirmation. [New transcripts and evidence](verification/revalidation.md) document the distinction.

Final standard Lighthouse 13.9.1 / bundled Chromium 161 production/demo measurements were **desktop 84/100/100/100** and **mobile 69/100/100/100**, ordered Performance/Accessibility/Best Practices/SEO. The 100 Performance target remains unmet. The main entry is **19.06% smaller** (359105 -> 290672 bytes); LCP discovery, image delivery and render-blocking audits pass. Native/GPU-correlated stalls and initial-load unused-JavaScript diagnostics remain. Separate intermediate controls measured Chrome 159 desktop 100/mobile 73 Performance and software-renderer mobile 99; those are not substituted for final standard scores. [The final review](verification/final-review.md) links all actual reports, trace, failed/rejected attempts, screenshots and current transcripts. Historical frontend/upload/realtime reports remain intact.

The audit helper writes to `verification/performance-after` by default and accepts validated `performance-before`, `performance-diagnostic`, `performance-stable` and `performance-software` output names. It overwrites the selected output folder; preserve existing results or use Git before repeating a run. Set process environment `CHROME_PATH` only when deliberately selecting another browser; its version/configuration must accompany comparisons. Diagnostic software rendering explicitly adds `--disable-gpu` and is not a default mobile result. No audits are disabled. Signed-in live-provider flows were not Lighthouse-measured, and automated scans do not certify all user-authored content. Uploaded videos require content-specific caption/audio-description review; no formal all-browser/screen-reader certification is claimed.

The optimized build uses the installed **Zod Mini** functional API for shared/client validation and lazy-loads signed-in upload tools. It inlines the small critical stylesheet (up to 16 KiB) and emits `dist/client/style-csp-hashes.json`. A host with strict CSP should include the emitted quoted hashes in `style-src`, alongside its required external-style policy; `unsafe-inline` is unnecessary for this generated style. No deployment CSP policy is applied or certified here. Original SVG artwork and styling remain unchanged.

The fresh production dependency audit reports **two critical entries on the required Mongoose 8/MongoDB-driver line**. The offered fix changes Mongoose to major 9 and was not applied. This unresolved release risk, live-service prerequisites and missing slide are recorded in the requirement review. Registry review confirms 8.24.15 remains the latest published Mongoose 8 at this review; a clean dependency audit or production readiness is not claimed.

## Architecture and reuse

`client/social` separates the transport-independent sync state machine, validated feed API, Pusher lease adapter and React presentation; `client/upload` owns transport/draft use cases; `client/auth` owns the Firebase lifecycle. `shared` contains runtime contracts. Server domain/application ports are independent of Express/provider SDKs; infrastructure implements Mongoose, S3, Firebase and Pusher adapters. `server/index.ts` is the provider composition root.

Compatible patterns were adapted locally from Lab6 Ex0 (`createRoot`/Firebase), Lab6 Ex1 (S3 native POST, owned uploads and injected HTTP services), Lab4 HW1 (modal/gallery focus), and Lab5 HW3 (Pusher authorization, lifecycle and `_id` merging). Strict TypeScript, Zod, transactional sequence cursors, actual progress and the HW1 contracts replace incompatible legacy behavior. Previous labs and unrelated homework are unchanged by these commits. The WBS contains the detailed reuse inspection table.

Provider references: [Zod Mini functional validation](https://zod.dev/packages/mini), [Pusher custom channel authorization/lifecycle](https://pusher.com/docs/channels/using_channels/connection/), [private channels](https://pusher.com/docs/channels/using_channels/private-channels/), [Firebase ID token verification](https://firebase.google.com/docs/auth/admin/verify-id-tokens), [S3 presigned POST SDK](https://docs.aws.amazon.com/AWSJavaScriptSDK/v3/latest/Package/-aws-sdk-s3-presigned-post/). These supplement the assignment and do not replace the missing slide.

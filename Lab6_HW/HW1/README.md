# HW1: #JusticeForHimassTanVuu

Work in progress. The current authorized scope is project setup and backend implementation. Interactive Stories, upload UI, optimistic rendering, and browser Pusher synchronization remain pending.

Client Firebase session support is implemented for the direct-upload work. Enable Email/Password sign-in in your Firebase project, provision an account through your normal account-management process, and supply the public `VITE_FIREBASE_*` settings. The modular SDK manages session persistence and token renewal; this app does not copy tokens into custom storage. Only API requests receive Bearer tokens. An unconfigured build shows an unavailable-sign-in message. Local adapter tests are separate from live Firebase verification.

Direct-upload transport uses the existing S3 presigned POST endpoint. Set `VITE_MEDIA_UPLOAD_ORIGINS` to the exact HTTPS origin(s) returned by your bucket's signing response; wildcards, paths, credentials and non-HTTPS destinations are rejected. `VITE_API_BASE_URL` is blank for same-origin/proxied API calls or an explicit trusted HTTPS API origin (local HTTP is permitted only for loopback development). Signing and post persistence get current Firebase Bearer tokens and retry a 401 once after forced refresh. Storage receives only the signed native FormData fields and file, with credentials disabled and no manually set headers. The browser supplies multipart boundaries. Upload progress comes from XHR byte events, not timers. Policies within five seconds of expiry are refused and renewed once before sending; an unavailable fresh policy surfaces an error. Local unit checks do not establish bucket-side expiry/CORS acceptance.

The upload controller freezes each draft's file, text and mutation ID. A failed/cancelled item leaves the optimistic feed but remains explicitly retryable. Transfer failure requests new signing permission on retry; once transfer completes, every save retry reuses the same upload and mutation IDs. A lost acknowledgement therefore cannot create a second post through the idempotent backend. Cancellation while saving is marked ambiguous because an HTTP abort cannot undo a server commit. Matching canonical deliveries win over late request failures. Preview URLs and requests are released on discard, successful reconciliation, account switch or unmount; failed drafts retain their preview only while available for retry (up to five retained drafts).

Implemented backend routes and payloads are listed in [CONTRACTS.md](CONTRACTS.md). Public reads expose the shared community feed and individual posts. Mutations use Firebase Bearer authentication and strict Zod parsing; unsigned media and client-supplied authors/URLs are rejected. Post creation is idempotent per verified user/mutation ID and per issued upload, with transactional revisions for snapshot pagination and delta recovery.

See [TASK_DECOMPOSITION.md](TASK_DECOMPOSITION.md) for statuses and actual verification, and [CONTRACTS.md](CONTRACTS.md) for the local API design and missing Part 2 Slide 30 reference. No live service or UI quality result is implied by this setup.

Reusable source is adapted locally from Lab6 Ex0 (`createRoot`), Lab6 Ex1 (injected Express/auth, S3 presigned POST and owned-upload verification), and Lab5 HW3 (Pusher channel authorization). Strict TypeScript, Zod, transactional sequence ordering, and HW1 DTOs replace incompatible legacy behavior. Previous labs are not modified.

Development prerequisites: Node.js 24.12+, npm 11, and a MongoDB Replica Set/Atlas for transactional writes. The selected maintained Firebase packages require this newer runtime; repository-wide Node 22.12 is insufficient for this package. Service credentials belong in ignored local environment files or runtime configuration.

Run these commands inside `Lab6_HW/HW1`:

```powershell
npm ci
Copy-Item .env.example .env
# Replace placeholders in ignored .env with your own configuration.
npm run dev
# In another terminal, when backend configuration is available:
npm run dev:server
```

The frontend uses port 5173 and proxies `/api` to port 4001. `npm run build` emits the frontend under `dist/client` and the compiled server under `dist/server`; `npm start` runs the compiled backend. `npm run preview` serves only the built frontend, so configure a reverse proxy for `/api` in production. No production hosting is configured.

Backend service setup:

- MongoDB must be a Replica Set/Atlas, even for a single-node development database, because post insertion and feed sequencing are transactional. Startup creates the indexes and initial feed counter. Do not point tests at production data.
- Firebase Admin uses Application Default Credentials and the explicit project ID. Enable the intended client auth provider later. Auth emulator environment variables are rejected by this backend; tests inject an explicit verifier. Missing/invalid credentials return 401, while an identity-service outage returns 503. `GOOGLE_APPLICATION_CREDENTIALS` is a server-only path to an ignored credential file; workload identity is preferable in production.
- Use an S3 bucket with **versioning enabled**, a least-privilege server role able to issue uploads and inspect/read object versions, and a CDN/origin that serves and caches the requested `versionId`. The backend stores a version-specific URL, preventing subsequent signed-policy reuse from changing committed media. Set bucket CORS to the exact frontend origin, method POST, and the headers required by the browser. Do not enable unrestricted unsigned uploads. No bucket/CORS/identity resources are created by this repository.
- Signing allows 30 requests/minute per verified user; post creation allows 60/minute. Limit stores are process-local. A multi-instance deployment needs a shared rate-limit store and explicitly configured trusted reverse proxies; the app does not trust arbitrary forwarded IP headers.
- Server timeouts bound inbound HTTP requests. Environment/configuration errors and upstream failures are sanitized; raw SDK errors, request bodies, and tokens are not logged.

The post service publishes a minimal Pusher notification only after persistence and returns `realtime: pending` if publication fails. Retrying the same mutation republishes without inserting again; delta reads recover persisted posts. Configure the server-only Pusher credentials and cluster from `.env.example`. Private-channel authorization permits only `private-justice-feed` for authenticated users and limits requests to 120/minute/user. The server uses bounded HTTP requests and destroys its Pusher HTTPS agent on shutdown; it creates no browser subscriptions or MongoDB Change Streams. Browser subscribers must retrieve and deduplicate actual delta records on notification/reconnect and periodically while connected. External Firebase, S3, and Pusher verification remains WBS 6.1.

Checks are `npm run typecheck`, `npm run lint`, `npm test` (backend), `npm run test:client` (component smoke check), and `npm run test:e2e` (browser setup smoke check). Playwright needs its Chromium install: `npx playwright install chromium`. Browser checks currently cover setup only, not the pending social UI. Backend database tests will start an isolated real MongoDB Replica Set; optionally set `MONGOMS_SYSTEM_BINARY` to an existing mongod binary to avoid a download.

Tests do not load `.env` and do not connect to a configured application database or live Firebase/S3/Pusher services. To use an existing binary, set the test runner's environment directly, for example `$env:MONGOMS_SYSTEM_BINARY='C:\path\to\mongod.exe'` and `$env:MONGOMS_VERSION='8.2.6'` (matching that binary), then run `npm test`. This reuses only the executable; each test run creates and removes its own isolated database.

Architecture: `client/` owns presentation, `shared/` owns Zod contracts, `server/application/` owns use cases/ports, `server/domain/` owns application errors, `server/infrastructure/` owns provider and Mongoose adapters, and `server/http/` owns HTTP wiring. Only the composition root (`server/index.ts`) reads runtime provider configuration. Domain/use-case code does not depend on Express or provider SDKs.

Implementation references: [Express 5 migration](https://expressjs.com/en/guide/migrating-5/), [Mongoose 8 schemas](https://mongoosejs.com/docs/8.x/docs/guide.html), [Firebase Admin ID token verification](https://firebase.google.com/docs/auth/admin/verify-id-tokens), [AWS S3 presigned POST SDK](https://docs.aws.amazon.com/AWSJavaScriptSDK/v3/latest/Package/-aws-sdk-s3-presigned-post/), and [Zod schema API](https://zod.dev/api). These references supplement the assignment; they do not supply the missing slide contract.

Dependency limitation: the setup production audit reports two critical entries (`mongoose` and its `mongodb` dependency) on the required Mongoose 8 line. The suggested audit fix changes the Mongoose major and is not applied. This package does not claim a clean dependency audit or production readiness. Reassess a compatible upstream fix before deployment; keep database credentials scoped and the database private.

Verification on 2026-12-21 used Node 24.12.0/npm 11.21.3: clean install, strict typecheck, lint and build passed; all 30 backend tests passed. Database integration used an isolated real mongod 8.2.6 Replica Set. SDK policy tests use test-only credentials; metadata, identity and Pusher tests inject explicit transports/verifiers. The earlier setup checks passed one component test and one production-browser `createRoot`/console smoke test. No live Firebase/S3/Pusher result, full social UI behavior, WCAG conformance, deployment, or Lighthouse metric is claimed. See the WBS ledger and AI audit for scope, failures and corrections.

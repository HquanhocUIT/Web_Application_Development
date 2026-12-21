# HW1 local contracts

Part 2 Slide 30 was not located during repository inspection. These contracts implement the supplied assignment and local design decisions; they do not claim conformance to an unseen slide.

## Trust and transport

The JSON API is under `/api/v2`. Feed reads are public. Every API mutation, including media signing and private-channel authorization, requires `Authorization: Bearer <Firebase ID token>`. Identity comes only from Firebase Admin verification (including revocation checking), never request fields. Missing, malformed, invalid, expired, revoked, or disabled-user tokens produce 401 with `WWW-Authenticate: Bearer`. An authenticated actor without upload/channel permission receives 403. Verification service outages return 503, without permitting writes.

Errors use `{ "error": { "code": "VALIDATION_ERROR", "message": "Invalid input." } }`. Invalid input/JSON/cursors: 400; missing resource: 404; conflicts: 409; oversized request: 413; unsupported content type: 415; rate limit: 429; upstream failure: 503; unexpected failure: 500. Error responses never echo input secrets or SDK messages. Unknown JSON properties are rejected. CORS permits only the configured exact frontend origin; clients without an Origin (CLI/server calls) may authenticate normally.

## Data and inputs

- Media is JPEG, PNG, WebP, or MP4, 1 byte through 10 MiB. Signing accepts `{ "contentType": "image/png", "size": 123 }`. Video posts require a descriptive text alternative. There is no dedicated subtitle-track authoring interface; actual video caption/audio-description content must be reviewed separately before claiming accessibility.
- A draft is `{ "uploadId": "<UUID>", "clientMutationId": "<UUID>", "caption": "<1-5000 trimmed characters>", "altText": "<1-1000 trimmed characters>" }`. No client author, timestamp, object key, media URL, or revision fields are accepted.
- A post is `{ "_id": "<MongoDB ObjectId string>", "authorUid": "...", "clientMutationId": "<UUID>", "caption": "...", "altText": "...", "mediaUrl": "https://...", "contentType": "image/png", "size": 123, "revision": 1, "createdAt": "<ISO timestamp>", "updatedAt": "<ISO timestamp>" }`. Stable `_id` is canonical; `revision` is a globally increasing committed sequence, not a client timestamp. Posts are immutable in this scope; edit/delete/reaction APIs are not introduced.
- Implemented client validation covers sign-in credentials, Story/feed controls, native Files and draft fields; incoming response/event boundaries are validated as well. Story data is explicitly illustrative static content, not an allegation or a live incident report. Carousel navigation and card selection/bookmark toggles are local UI state unless a later requirement authorizes persistence.

## Routes

| Route | Request | Success |
| --- | --- | --- |
| `GET /api/v2/health` | none | 200 `{ "status": "ok" }` (process health only) |
| `GET /api/v2/posts` | optional `limit` (integer 1-50, default 20), `cursor` | 200 `{ "items": [post], "nextCursor": "..." or null, "syncCursor": "0" }` |
| `GET /api/v2/posts/delta` | `after` (nonnegative sequence string, default `0`), optional `limit` | 200 `{ "items": [post], "syncCursor": "...", "hasMore": false }` |
| `GET /api/v2/posts/:id` | ObjectId | 200 `{ "post": post }` |
| `POST /api/v2/media/sign` | signing JSON | 201 `{ "uploadId": "<UUID>", "method": "POST", "url": "https://<storage>/", "fields": {"...": "..."}, "expiresIn": 120, "expiresAt": "<ISO timestamp>" }` |
| `POST /api/v2/posts` | draft JSON | 201 `{ "post": post, "created": true, "realtime": "published" or "pending" }`; identical retry: 200 with `created: false` |
| `POST /api/v2/pusher/auth` | JSON or form-urlencoded `{ "socket_id": "123.456", "channel_name": "private-justice-feed" }` | 200 provider authorization JSON |

Examples: `POST /api/v2/posts` without a token returns 401 before payload validation or writes. A valid token plus `{ "caption": " " }` returns 400. An authenticated signing request containing `authorUid` returns 400. Reusing a mutation ID for different content or reusing an upload for a different post returns 409. The same mutation ID is scoped to the verified UID.

## Upload lifecycle

Use one provider: AWS S3 presigned **POST**, adapting `Lab6_Ex/Ex1/src/upload.js`. The supported SDK constructs signatures unchanged; do not implement cryptographic primitives. A 120-second policy binds an unpredictable, UID-scoped key, exact MIME, exact object length, and bucket. The server retains the issued upload ID/key/owner/size/type and canonical configured CDN URL. Before creating a post it verifies the stored object's metadata with S3 HeadObject. The API does not accept arbitrary media URLs. Issued uploads have a one-hour completion window; signature expiry and completion expiry are distinct. A retry of an already persisted post remains valid afterwards.

The browser will append returned fields and file to native FormData without setting multipart Content-Type itself. Firebase tokens go only to this API. Storage CORS must permit the frontend origin and POST; the bucket is not writable anonymously without its signed policy. Uploaded objects must be immutable after completion: configure versioning/object retention or equivalent overwrite protection and serve the committed version, or prevent post-signature URL reuse by waiting for expiry before treating unversioned objects as final. The backend will require a version ID from HeadObject and persist/serve that exact version. Provider configuration is a deployment prerequisite, not verified by local SDK tests.

The implemented browser client also requires an exact HTTPS storage-origin allowlist and refuses instructions expiring within five seconds. It renews stale instructions once before sending, exposes native XHR progress (unknown totals remain indeterminate), and distinguishes transfer completion from post persistence. A failed transfer retries with fresh permission. Once transfer has completed, every post-save retry preserves the upload ID, mutation ID and frozen text, including after a lost/failed acknowledgement. Cancellation while saving may leave a committed post; Retry checks the same identity rather than silently creating another. Failed drafts are removed from the optimistic feed and retained separately for retry/discard until logout, unmount or successful reconciliation.

## Ordering, retries, and realtime

Use a MongoDB Replica Set/Atlas transaction to insert a post and increment a singleton counter atomically. The counter serializes writers, so a higher committed revision cannot hide a lower uncommitted revision. Unique `{ authorUid, clientMutationId }` and `uploadId` indexes enforce concurrent retry safety. No GridFS libraries or binary documents are used.

Feed order is `(createdAt DESC, _id DESC)` with matching compound index. The first page captures a committed sequence watermark; all subsequent page cursors retain it and exclude later inserts. Cursors are bounded base64url JSON `{ "snapshot": 5, "createdAt": "...", "id": "..." }`, strictly validated, and never treated as authorization. New inserts are recovered independently by delta reads. Delta results use `revision ASC`, are bounded to `limit`, and advance only through returned committed records (or to the current committed watermark when caught up). Ahead-of-server cursors return 400; immutable history has no retention expiry/reset in this scope. No initial history/event race may advance the client watermark beyond unseen records.

Only the server publishes `post.created` to `private-justice-feed` after commit. Event payload is `{ "type": "post.created", "post": { "_id": "...", "revision": 1, "clientMutationId": "..." } }`. This minimal notification remains bounded even for long Unicode captions, respecting the [Pusher event size limit](https://pusher.com/docs/channels/library_auth_reference/rest-api/). The client retrieves actual changed posts through the delta endpoint; it must not advance its applied cursor simply on receiving a notification. All authenticated users may subscribe to that one community channel; other channel names return 403. There are no client events. Publication is best effort after commit; failure returns `realtime: pending` without undoing the post. An identical retry republishes; subscribers deduplicate. Durable delta reads provide recovery after an event loss/reconnect. The implemented client polls deltas as well as catching up on reconnect, so a transient publication failure during an otherwise connected session is eventually recovered. This is not an exactly-once delivery claim.

## Frontend source and interaction behavior

The initial Demo feed and Stories are explicitly fictional and use only validated local artwork/data. The Community feed reads `GET /api/v2/posts?limit=5` and follows the returned opaque cursor for older posts. It does not replace errors with fictional posts. Refresh restarts snapshot pagination. Signed-in Community feed owns one private Pusher subscription; signed-out reads use polling. Events are validated hints, never cursor authority. Snapshot reads supply the initial watermark, then delta pages recover concurrent arrivals; reconnect/subscription success and a 15-second timer request more deltas. Batches are bounded to 20 pages per wake; invalid cursor responses permit one snapshot reset per session before requiring explicit refresh. All reads, handlers and leases are disposed on source/session changes and unmount. Canonical reads and completed upload results merge by `_id`/revision, and matching mutation IDs reconcile pending uploads. Demo and backend records are never mixed into one source.

Category, source, saved and search controls use strict frontend Zod contracts; search is local to loaded posts and bounded to 100 characters. Like/Save are local UI toggles with stable visible labels and `aria-pressed`, not server counts. Refresh retains cards while loading to preserve local pressed state for retained records. Newly submitted drafts switch to Community feed; failed uploads remain separate and retryable. Preview object URLs are released on replacement, removal and unmount as well as upload-controller lifecycle cleanup.

## Verification boundaries

Automated HTTP tests may inject Firebase/storage/Pusher adapters; database integration tests must use a real disposable mongod Replica Set. Live Firebase, S3 bucket policy/CORS/versioning, and two-client Pusher delivery require external configuration and are tracked separately in WBS 6.1. Provider SDK output tests establish functional interoperability shape only. Final requirement/service-mode evidence and accessibility/performance limits are recorded in `verification/requirements.md` (earlier frontend snapshot: `verification/frontend.md`); backend implementation alone does not establish browser acceptance.

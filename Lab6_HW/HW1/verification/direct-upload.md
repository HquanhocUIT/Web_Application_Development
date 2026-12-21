# Direct-upload verification — 2026-12-21

Implemented scope: Firebase client session handling; authenticated signing; direct S3-compatible FormData transport; byte progress; optimistic drafts; error rollback, cancel and retry; responsive composer/cards. Stories, full newsfeed integration and Pusher browser subscriptions are not implemented in this step.

## Executed checks

Node 24.12.0/npm 11.21.3 were used through the existing ignored local runtime. All commands ran in `Lab6_HW/HW1`.

| Command/check | Actual result | Boundary |
| --- | --- | --- |
| `npm run typecheck` | Passed | Strict client, server, shared and test compilation |
| `npm run lint` | Passed | No remaining lint errors/warnings |
| `npm run test:client` | 22 passed | Injected auth/fetch/XHR ports, real React composer and controller |
| `npm test` | 30 passed | HTTP, schema, SDK and real isolated MongoDB Replica Set tests |
| `npm run test:e2e` | 11 passed | Actual Chromium HTTPS requests/FormData/XHR, production Express routes/services, fake identity/storage and real isolated MongoDB |
| `npm run build` | Passed | Production client and compiled server |
| Normal browser-upload console collection | No warnings/errors | Successful native multipart upload only |
| Responsive/keyboard checks | Passed at 320/390/768/1440 CSS px; file -> caption -> description tab order | Composer layout; not a full WCAG conformance claim |

Database execution used the existing mongod 8.2.6 executable via `MONGOMS_SYSTEM_BINARY` and matching `MONGOMS_VERSION`. Tests created their own database; earlier-lab databases/source were not modified. No additional dependency install was needed in this step.

## What was verified

- Actual Chromium network upload throughput was throttled to 256 KiB/s. A canvas-generated PNG exceeding 1 MB produced a native progress value strictly between 0 and 100 before completion. The pending card remained until the post-save acknowledgement; byte completion was not treated as publication.
- The local HTTPS storage server parsed the browser's native multipart request. It received the expected file/fields and browser-generated multipart boundary, with neither Authorization nor Cookie headers. No file bytes went through the signing endpoint.
- Client validation rejected zero-byte, unsupported SVG and over-10-MiB files before signing. Shared/backend tests also rejected forged fields, malformed requests and invalid size/MIME metadata before effects.
- Unauthenticated signing returned 401. An unauthorized session caused exactly one forced-refresh retry, then rollback without issuing a storage request. The same draft could be retried after the fixture identity service recovered.
- Backend SDK tests verified the generated 120-second policy expiration and exact type/size constraints using test-only credentials. The client refused stale instructions and renewed them once before sending bytes. A local fixture's expired upload permission returned 403; retry obtained new permission and persisted one post. This fixture is not an S3 signature verifier and does not prove live bucket rejection.
- Storage 503 and API 503 after database commit both rolled optimism back to an explicit retryable draft. Retrying the post-commit case reused the same completed upload/mutation IDs, performed no second transfer, and left exactly one post in real MongoDB.
- Cancellation and logout aborted in-flight transport and removed active optimism; logout cleared drafts before another session. Controller tests verified object-URL revocation, invalid inputs without side effects, stale progress/completion rejection, and canonical delivery winning over a late failed acknowledgement.
- Normal console diagnostics were empty. Deliberate HTTP-failure cases retained/asserted expected Chrome 403/503 resource diagnostics and no runtime page errors; those diagnostics are not represented as a clean failure-path console. The runner also emitted its existing NO_COLOR/FORCE_COLOR environment warnings.
- After the full 11-test browser run, cancellation/logout console assertions were strengthened and those two browser tests were rerun: both passed with empty warning/error collections. Typecheck and lint passed again with those additions.

## Reproduction and limits

Run `npm run test:client`, `npm test`, and `npm run test:e2e` with Node 24.12+/npm 11. Playwright Chromium and OpenSSL are required for browser tests. OpenSSL may come from Git for Windows. The test server creates short-lived TLS material under ignored `.cache/test-tls`; fixture bundles and Playwright artifacts are also ignored. Tests listen only on loopback and do not add a production bypass, configure cloud resources, or use another homework's credentials.

No HW1 `.env` was present during inspection. Live Firebase sign-in, real S3 CORS/versioning/CDN/expiry acceptance and live Pusher delivery were not tested. They remain WBS 6.1 prerequisites. Full WCAG 2.2 AA/Lighthouse audits remain WBS 6.2; no scores are claimed. Existing critical audit entries on the required Mongoose 8/driver line remain as documented in README.

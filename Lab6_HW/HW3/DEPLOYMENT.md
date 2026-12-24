# CI-gated delivery and hosting

HW3 is a static React dashboard with an optional same-origin read-only football API. Current release mode is explicitly fictional demo. A real provider/BFF and a Sentry project remain separate unverified integrations; publishing a demo does not satisfy those gates.

## Automated checks and release candidate

Repository-root `.github/workflows/ci.yml` runs on every push and PR, with Node 24.12/npm 11.7 and the HW3 lockfile/working directory. Every required gate fails the job on error: no-emit TS, ESLint, Vitest streak/standings regressions, production build, Chromium UI/Stories/AA tests, then an enabled native-SDK Web Vitals/error test build with local HTTP envelopes. No real Sentry or hosting credential is supplied to PR code. The `SENTRY_AUTH_TOKEN` workflow value is a clearly synthetic build-only canary, not a working token; release staging rejects its presence in public output.

Only after preceding checks pass, `scripts/prepare-release.ts` stages `artifacts/release/dist` plus `release.json`. The immutable GitHub artifact records the source commit/run/ref/event and exact asset hashes; it rejects links, environment files, source maps and a leaked build canary. This is a candidate, not automatic publication or a fabricated successful workflow outcome. A trusted operator verifies that the referenced run has actually completed successfully before promotion. Branch protection can require `HW3 required checks`; repository protection settings were not changed.

## Authorized Sites promotion

The connected Sites service registered the private Cloudflare project identified by `.openai/hosting.json`. New Sites default to owner-only access; do not widen its audience without a user request. Its expected URL is not deployment evidence until a native publish returns succeeded.

1. Verify the genuine GitHub run and compare its tested runtime source to the source being packaged. Keep a sanitized receipt; never copy GitHub/Sites credentials into files or shell arguments.
2. Mirror only HW3 runtime/build sources into the ignored `.site-release` checkout. Required inventory includes index.html, runtime src/public, package manifest/lockfile, tsconfig, Vite config, secure-headers build script and hosting manifest. Exclude other labs, Git metadata, `.env` files, installed packages, verification reports and generated output. Preserve the registered identity and static `dist` configuration. This source mirror is distinct from the original repository and its user changes.
3. Use the Sites source workflow with credentials through hidden stdin, the exact project ID, remaining ordered checks/build and an archive outside its checkout. Framework packaging uses the Sites build helper. This produces an exact Site source commit and archive; do not change that archive before publication.
4. Use the native owner-private save/deploy operation, retaining the returned version/deployment IDs. Poll only while pending/building/publishing. A final succeeded receipt with a URL verifies publication through the hosting service. Also check normal-TLS HTTP behavior; if owner sign-in blocks an unauthenticated browser, report that limit instead of claiming full public E2E verification.

Publication is an explicit trusted promotion following passing CI, using the user's deployment authorization. It is **not** an autonomous secret-bearing job on an untrusted PR. No claim is made that GitHub automatically deploys every commit to Sites.

## Configuration, headers and observability

See `.env.example` for public mode/poll/Sentry/release settings. Keep privileged provider/Sentry-upload tokens server-only. Vite rejects privileged-looking `VITE_*` names before bundling. A missing/invalid Sentry DSN cannot prevent the football UI from rendering; it means hosted telemetry delivery is not configured. Never substitute the verification DSN as a real production destination.

Production builds generate `_headers` with no-sniff/referrer/permissions/CSP policy and immutable hashed-asset caching. CSP permits only self plus the configured Sentry ingest origin (or the fixed same-origin tunnel). Any inlined build stylesheet receives an exact SHA-256 CSP hash; unsafe-inline/eval is not enabled. Header support must be checked on the actual host: local fixture headers do not prove hosted enforcement. Source maps are currently disabled and not uploaded; private source-map/release symbolication awaits an authorized Sentry upload project/token. Never publish hidden maps or pretend upload occurred.

Live mode needs a trusted host/proxy serving `/api/football` under the same origin. The static Sites demo does not supply that provider adapter. The optional `/monitoring/envelope` tunnel similarly requires a real operator-managed receiver before enabling it in production; the bounded loopback verification collector is not deployed.

## Health and rollback

Check that index, hashed JS/CSS, favicon and fictional fixture load, with correct content types; ensure Stories, refresh/results and keyboard flows remain usable. Keep each successful native version/deployment receipt and the source/build hashes. To roll back, select the previous saved version and its unchanged archive, verify its source/configuration/audience, and use the native deployment operation. Recheck health and record the resulting receipt; do not overwrite historical reports. Before two successful versions exist there is no genuine previous-release rollback to exercise. A documented rollback procedure is not evidence of an executed rollback.

Actual release/deployment verification, CI URLs, measurement reports and any access or service blockers are recorded in `verification/release-2026-12-25/` and the WBS. Never substitute a local URL, expected hostname, mock envelope or successful archive creation for a published release or hosted Sentry receipt.

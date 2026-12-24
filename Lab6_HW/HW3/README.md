# Man Dan FC · Matchday

Responsive football dashboard using React 19 createRoot/StrictMode, strict TypeScript and Zod. Follow the consecutive loss streak, recent results, official standings, signed position changes and keyboard-accessible post-match fan Stories.

**Default: fictional demo.** Man Dan FC and the Harbour League fixtures/reactions are original fictional material. Refreshing checks the fixture again; it does not randomly invent new results. A real football provider has **not** been verified. The live adapter is implemented and tested against controlled responses, independently of upstream live acceptance.

Read [CONTRACTS.md](CONTRACTS.md) for policies and [TASK_DECOMPOSITION.md](TASK_DECOMPOSITION.md) for task status/evidence. The current user-authorized implementation covers WBS 1–4. Sentry, traffic-spike verification, hosted CI/CD, deployment and Lighthouse remain later tasks.

## Local setup

Use Node >=24.12 and npm 11.7+. From this directory:

```sh
npm ci --ignore-scripts
npx playwright install chromium
npm run dev
```

Vite prints the local development URL. Production: `npm run build`, then `npm run preview`. Checks:

```sh
npm run typecheck
npm run lint
npm test
npm run build
npm run test:e2e
```

Playwright starts/stops an isolated preview server at `http://127.0.0.1:4183`, using the production build. To verify development behavior too, set `HW3_BROWSER_MODE=dev` for `npm run test:e2e` (PowerShell: `$env:HW3_BROWSER_MODE='dev'`); unset it afterward. Browser reports/traces normally go to ignored `test-results/`. No real credentials or provider calls are needed for the local suites.

Copy `.env.example` to `.env.local` only for local overrides; the demo default requires no credentials. Restart/rebuild after changes.

| Variable | Default | Meaning |
| --- | --- | --- |
| `VITE_DATA_MODE` | `demo` | `demo` reads `/demo/football.json`; `live` reads `/api/football`. |
| `VITE_REFRESH_MS` | `30000` | Poll interval in milliseconds, integer 10000–300000. |

Every VITE value is public. Never place a provider API key in the browser. Configuration errors render a setup message rather than silently assuming live data or changing modes.

## Connect a live feed

Provide an operator-managed same-origin `GET /api/football` returning `application/json` matching the exported [Zod schema](src/domain/contracts.ts). The checked-in [fixture](public/demo/football.json) illustrates the canonical shape; it is not live evidence and must not simply be relabeled as live. Set mode to `live` and rebuild only after connecting the endpoint. Vite preview alone does not provide that API: use a host/reverse proxy supporting both the frontend and the trusted adapter. Provider-specific normalization/server hosting is not supplied without a verified source contract.

The response supplies the actual club/league/season, authoritative full snapshot/version, source/as-of timestamp, bounded match history, current official table, nullable earlier reference and curated Stories. Match revisions cannot regress or conflict inside a newer snapshot. Use explicit `historyComplete: false` when earlier results are missing; use null for unavailable tables/references. Only provide original or authorized fan content. Keep provider keys/authorization/rate limits/cache in the trusted server, not public configuration. No arbitrary upstream URL is accepted by the frontend.

The adapter omits credentials, refuses redirects, limits streamed responses to 2 MiB and validates payload/mode/time/table consistency. Polling has a 10-second timeout, single-flight requests, bounded jittered backoff/Retry-After, source-based 2-minute staleness, abort cleanup and offline/hidden-tab pause/resume. The UI retains prior validated results on failure and never switches failed live data to demo. A successful fetch/check time is distinct from the provider's source time. Demo source time is deliberately historical.

No complete source was verified locally: an exploratory public ESPN standings read succeeded, while its team schedule returned HTTP 403. No denial was bypassed. No real club mapping, scores, data rights or refresh SLA is inferred from that partial check. WBS 3.3 remains Blocked.

## Architecture and reuse

`src/domain` owns pure normalized matches, streaks and official standings. `src/application` owns injected feed lifecycle/configuration. `src/adapters` owns demo/HTTP data. `src/ui` owns React presentation. HW1's createRoot/StrictMode, strict compiler settings and Stories/dialog/cleanup patterns are adapted locally; earlier football results or measurements are not imported as evidence.

```mermaid
flowchart LR
  UI[React dashboard and Stories] --> App[Feed lifecycle / provider port]
  App --> Domain[Pure streak / official standings / eligibility]
  App --> HTTP[Validated same-origin HTTP adapter]
  HTTP --> Demo[Original fictional JSON]
  HTTP --> Live[Operator-provided canonical live API]
```

Reuse: HW1 `client/social/Stories.tsx` for stable IDs, aria-pressed, arrows/Home/End, native dialog and focus restoration; `sync.ts` for revision, abort and lifecycle patterns; strict TS/createRoot configuration. Earlier leaderboard tests informed immutable pure functions, without importing PUBG ranking. HW1 accessibility checks informed AA/reflow/keyboard/browser-diagnostic checks. All adaptations live in HW3; no other homework/package was edited.

## Football and interaction rules

- Current streak counts final selected-club, selected-league, selected-season losses newest first. A win/draw resets it. Postponed, live, scheduled, void and abandoned matches do not count. Duplicates and revisions are reconciled before deriving counts; corrections/removals recompute state.
- Complete empty history means zero. Incomplete all-loss history means “at least N”; incomplete empty history means unknown. Another season or competition cannot extend the run.
- Second-from-bottom is official rank N−1 for a complete N-team league (N≥2). The tracked club keeps its actual rank when elsewhere. Official order resolves points ties. Delta = earlier position − current position, so positive means improvement. Missing/incompatible references are unavailable, never fabricated zeroes.
- Recent/all result controls are semantic pressed buttons. Stories are eligible only for confirmed final selected-team matches, without autoplay. Use Left/Right/Home/End to select, Enter to open, Escape to close. Native modal focus returns to the opener or a surviving Story/heading if a correction removes it.
- Mobile/tablet/desktop layouts, keyboard scrolling for the standings table, visible focus, reduced-motion support, polite updates and non-color delta labels are covered by local checks. Automated scans and scripted keyboard/visual review are not a full human assistive-technology conformance audit.

## Actual verification

See [local verification and raw reports](verification/ui-2026-12-25/README.md) and [AI failure audit](AI_Failure_Audit.md). Reports distinguish historical failed/intermediate runs from the final source. No earlier homework result is reused as HW3 evidence. Remaining axe incomplete checks and manual/platform limits are reported explicitly.

## Current limits

This is the requested data/dashboard increment, not the complete HW3 delivery. No deployed URL, Sentry ingestion, matchday traffic measurements, Lighthouse scores or hosted GitHub CI run is claimed. Source Slide 32 was unavailable in the inspected materials. Live upstream verification is Blocked; the remaining WBS 5–8 tasks are Not started. The UI and reports visibly distinguish fixtures, local mocks and genuine external services. Full manual screen-reader/cross-browser testing remains unperformed.

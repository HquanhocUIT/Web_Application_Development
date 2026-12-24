# Man Dan FC · Matchday

HW3, independently owned React 19 / strict TypeScript / Zod package. Read [CONTRACTS.md](CONTRACTS.md) for football rules, fixture/live boundaries and [TASK_DECOMPOSITION.md](TASK_DECOMPOSITION.md) for implementation progress and actual checks.

## Local setup

Use Node >=24.12 and npm 11.7+. From this directory:

```sh
npm ci --ignore-scripts
npx playwright install chromium
npm run dev
```

Production: `npm run build`, then `npm run preview`. Checks: `npm run typecheck`, `npm run lint`, `npm test`, `npm run test:e2e` (build first).

Copy `.env.example` to `.env.local` only for local overrides; the demo default requires no credentials. Every VITE value is public. Never place a provider API key in the browser. Live mode requires an operator-managed same-origin canonical feed at `/api/football`; no endpoint or real club mapping has been verified yet. Errors in live mode never silently switch to fixtures.

## Architecture and reuse

`src/domain` owns pure normalized matches, streaks and official standings. `src/application` owns injected feed lifecycle/configuration. `src/adapters` owns demo/HTTP data. `src/ui` owns React presentation. HW1's createRoot/StrictMode, strict compiler settings and Stories/dialog/cleanup patterns are adapted locally; earlier football results or measurements are not imported as evidence.

## Current limits

This is incremental implementation, not a complete HW3 delivery. WBS records the implemented subset. No deployed URL, Sentry ingestion, Lighthouse result or hosted CI run is claimed. Source Slide 32 was unavailable in the inspected materials. See WBS for verification as tasks finish.

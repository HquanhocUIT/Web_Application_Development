# HW3 production Lighthouse verification

Executed locally on 2026-12-25 (Asia/Saigon; raw UTC timestamps are in each report). Lighthouse13.9.1 / Chromium161, default simulated mobile and desktop profiles, normal sandbox, production build with native Sentry tracing enabled at100% sampling and a synthetic DSN/local HTTP receiver. Tracker, refresh, standings and Stories remain present. This is not an authenticated hosted audit, live football evidence or hosted Sentry ingestion. Exact configuration/build hashes/SDK envelope counts are in each summary; JSON/HTML reports are actual tool output.

| Run | Mobile P/A/BP/SEO | Desktop P/A/BP/SEO | Mobile LCP ms | Mobile TBT ms | Desktop CLS |
| --- | --- | --- | --- | --- | --- |
| [before](before/summary.json) | 98/100/96/100 | 98/100/96/100 | 902.77 | 180.0 | 0.090960 |
| [after](after/summary.json) | 95/100/100/100 | 100/100/100/100 | 622.26 | 259.0 | 0.000909 |
| [tuned](tuned/summary.json) | 95/100/100/100 | 100/100/100/100 | 620.27 | 257.0 | 0.001291 |
| [final](final/summary.json) | 99/100/100/100 | 100/100/100/100 | 620.44 | 147.5 | 0.001291 |

Baseline: CSS render blocking, large entry bundle, a Zod capability probe causing a caught CSP issue and initial footer movement. Fixed with strict Zod jitless configuration, exact stylesheet CSP hashes, static vendor module preloads, reserved loading height and normal gzip delivery. Cached Intl formatters and panel containment preserve rendering semantics. The final run additionally uses the documented Sentry __SENTRY_DEBUG__=false production flag; tracing/Web Vitals/error capture remain enabled. Actual native-SDK E2E verifies no CSP issue and all three vital names after interaction.

Remaining target gap: final mobile Performance99, primarily147.5ms simulated TBT and unused JavaScript from retained React/Zod/native observability code. Desktop achieved100/100/100/100; both accessibility scores100 exceed the required95 floor. The intermediate mobile95 runs are preserved, not omitted. Removing SDK instrumentation, weakening CPU throttling, delaying first paint or dropping Stories was not used. No further safe evidence-backed reduction was identified in this bounded review. Scores vary by machine/load and are not field percentiles.

Navigation Lighthouse does not measure INP. See ../spikes/final/summary.json for native interaction LCP/INP/CLS and the controlled workload. Zero CLS is retained as an observed numeric value, never substituted for a missing sample. Manual screen-reader, cross-browser and real-traffic p75 verification remain outstanding.

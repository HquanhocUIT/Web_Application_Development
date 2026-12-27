# Corrected HW6 performance regression - 2026-12-28

Actual Node20.20.2/npm10.9.0, all8 recorded checks exit0: typecheck, lint,108 Vitest, ordinary build, enabled-SDK build, cached Chromium install,17 Playwright and npm audit0. No failed/pending/skipped/flaky tests. Ten axe scans have0 confirmed violations and25 incomplete node occurrences; keyboard/focus/reflow/contrast tests pass. browser-output.zip preserves current JSON including actual metric envelopes, error-event capture and diagnostics. Raw logs are losslessly archived; log-provenance records only readable trailing padding normalization.

The preceding followup-performance-2026-12-28 run failed1/108 unit tests: child-process ETIMEDOUT while other jsdom workers imported concurrently. Its107 passes are not an accepted all-pass run. Vitest is now bounded to2 workers; assertions and existing child/case deadlines remain unchanged. This corrected run is fresh, not a relabeling.

Independent explicit callback session: LCP464ms, INP152ms, CLS0.0018308189577526516, all strict targets met. Synthetic DSN/local real SDK receipt, not hosted acceptance/field p75. Separate viewport samples and production Lighthouse retain their own actual timings; metrics are not mixed into a percentile. Clean owning-lock install remains historical until the final clean check.

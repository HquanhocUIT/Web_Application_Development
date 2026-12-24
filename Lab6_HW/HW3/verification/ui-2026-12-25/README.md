# Local data/dashboard verification · 2026-12-25 (Asia/Saigon)

This records actual HW3 local runs against original fictional fixtures. It does not establish a live football source, hosted CI, a public deployment, Sentry ingestion, traffic-spike performance or Lighthouse scores.

## Final reviewed source

[manifest.json](manifest.json) records the pre-commit base SHA, LF-normalized tested-source SHA-256 hashes, exact production artifact hashes and tool versions. The base SHA alone does not identify the tested working tree. These hashes bind the final reviewed implementation and tests; documentation/evidence files are excluded from the source hash list to avoid self-reference.

| Check | Actual result | Evidence |
| --- | --- | --- |
| `npm run typecheck` (`tsc --noEmit`) | Passed | Executed under Node 24.12.0 before the final production build. |
| `npm run lint` (`eslint . --max-warnings 0`) | Passed | Executed with zero lint warnings before the final production build. |
| Vitest regression/component suites | **74 passed**, 0 failed, 0 pending | [Final actual JSON](unit-reviewed-results.json). |
| `npm run build` | Passed | Vite 8.4.6; production asset hashes in manifest. No Lighthouse result inferred. |
| Production headless Playwright | **13 passed**, 0 unexpected failures | [Reviewed production run](reviewed-production/playwright-results.json). |
| Development headless Playwright | **13 passed**, 0 unexpected failures | [Reviewed development run](reviewed-development/playwright-results.json). |
| Browser console warnings/errors/uncaught exceptions | **0 in all 13 verified flows in each mode** | Per-test `browser-diagnostics.json` under both reviewed run folders. This is not an assertion about untested browsers/upstream outages. |
| axe AA-tagged checks | **0 violations in 10 scans** | Raw `axe-*.json` under reviewed-production; 320/390/768/1440 dashboard/dialog, actual doubled text and malformed-feed feedback. |
| Dependency advisory audit | **0 vulnerabilities** (production and dev) | [Actual npm JSON](npm-audit.json), time-bound registry advisory result. |

Tools: portable Node 24.12.0; npm 11.7.0 for fresh lockfile/clean install, system npm 10.9.0 CLI running scripts under portable Node 24.12.0; React 19.3.1; TS 5.9.3; Zod 4.6.7; Vitest 4.1.12; Playwright 1.66.1; Chromium 161.0.8219.4; axe 4.14.1. Windows host. The terminal runner emits NO_COLOR/FORCE_COLOR environment warnings, distinct from the captured zero browser warnings/errors.

## Coverage and accessibility review

- Domain regressions exercise final wins/draws/losses; postponed/live/scheduled/abandoned/void matches; away perspective; duplicates; out-of-order revisions; corrections/removals; season/league/team boundaries; incomplete-history zero/unknown/lower bound; official N−1 for several league sizes; rank ties; signed improvement/decline; missing/incompatible references; safe long-running versions; stale/corrupt payloads.
- Adapter/lifecycle checks exercise fixed canonical endpoints, schema/mode/time/byte bounds, HTTP 401/403/429/500/503, Retry-After, single-flight polling, request timeout, bounded retry, retained data, source staleness, StrictMode, visibility/offline pause/resume, abort and cleanup. Provider responses and clocks are controlled, not external feed proof.
- Real browser interactions cover corrected results, duplicate refresh, loading/empty/invalid data, last-five/all controls, keyboard Story selection, modal Tab/Shift+Tab, Escape and focus return, and removal of an open Story when finality changes. Focus/keyboard actions are scripted in a real browser; no human assistive-technology session is claimed.
- Screenshot inspection covered desktop, narrow mobile, doubled text and a mobile Story dialog. Text actually doubles in computed size. Layout has no document overflow at 320/390/768/1440; the standings table intentionally scrolls in a named keyboard-focusable region. Mobile Stories scroll within their carousel. Target sizes are checked at >=24×24 CSS pixels; reduced motion is enabled in viewport scans. Long unbroken names and a 300-loss lower bound also reflow.
- Final axe reports retain **23 color-contrast incomplete node occurrences across the 10 scans**, including repeated targets. These are not 23 distinct automatic failures or passes. Short glyphs and decorative pitch strokes limit automatic background detection. The additional `contrast-review.json` records **15 actual computed foreground/background checks**, using the brightest .09-opacity white pitch composite where applicable: minimum observed ratio **5.9197:1**, above each checked threshold. Geometry/appearance was inspected in screenshots. The missing group role from the earlier incomplete semantic check was fixed. Raw incomplete results remain preserved.

Full human screen-reader, Safari/Firefox, forced-colors and field-device testing remain unperformed. Automated AA checks, contrast calculations and visual/keyboard review do not prove every WCAG 2.2 AA success criterion. Lighthouse was **not run**; no >=95 or 100 accessibility score is asserted.

## Report chronology

| Folder | Meaning |
| --- | --- |
| `before/` | Initial accessibility run: 5 failed / 5 passed browser tests; serious label-in-name findings on brand/Story overrides. Raw reports show the failure. |
| `production/`, `development/` | Intermediate 12-test passing runs before the later data-revision review. Historical only. |
| `final-production/` | A later 12-test passing production run with data fixes, before the final group-role/contrast-review changes. Historical only. |
| **`reviewed-production/`** | **Authoritative final production source**, 13 passing tests, screenshots, 10 raw axe scans, computed contrast and per-test diagnostics. |
| **`reviewed-development/`** | **Authoritative final development source**, 13 passing tests and per-test diagnostics. |

Fresh evidence directories were reserved rather than overwriting retained before/intermediate reports. The [AI audit](../../AI_Failure_Audit.md) records actual failed attempts, root-cause limits and fixes. Final unit JSON was generated with the direct executable command below after an attempted npm-forwarded reporter command produced no file; test exits alone were not treated as proof of an artifact.

```sh
npm run typecheck
npm run lint
node node_modules/vitest/vitest.mjs run --reporter=json --outputFile=<fresh-report-path>.json
npm run build
npm run test:e2e
# Development repeat: set HW3_BROWSER_MODE=dev, run test:e2e, then unset it.
npm audit --json
```

Read-only final review checks source/report hashes, report counts, all diagnostic arrays, WBS/README links, staged scope and Git whitespace. Only HW3 files are included in this task's commit; prior labs, HW1/HW2 and existing unrelated worktree changes are preserved.

## Later runtime-provenance correction

WBS7.1 discovered that Windows npm shims can select their adjacent system Node22 despite PATH preparation for Node24. The historical manifest's claim about every nested local process running Node24 was not verified and must not be treated as proof. Preserve the actual local test/browser results, but use the later release verification, explicit Node24/npm11 shims, worker-version assertion and hosted GitHub Node24 runs as authoritative runtime evidence. See AI_Failure_Audit.md for the observed cause/correction.

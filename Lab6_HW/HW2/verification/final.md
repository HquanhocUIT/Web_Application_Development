# HW2 local verification ? historical 2026-12-21

Latest follow-up: [2026-12-24 Lighthouse, actual approval and 35-test review](lighthouse-2026-12-24/README.md). This document retains the earlier run.

Date: 2026-12-21. Windows, Node 24.12.0, npm 10.9.0, Playwright 1.66.1 matching headless Chromium, axe adapter 4.14.1, MCP server/client 2.6.0, AI SDK 7.1.16, TypeScript 5.9.3, Zod 4.6.7. Source targets and credentials were controlled/synthetic; no real ignored project secrets were scanned.

## Executed checks

Commands ran from HW2 using Node 24 with `D:/node/node_modules/npm/bin/npm-cli.js` explicitly to avoid the older system npm launcher. Only the existing ignored HW1 runtime executable was reused; no HW1 files changed.

| Command | Actual result | Saved evidence |
| --- | --- | --- |
| `npm ci --ignore-scripts --no-fund` | Passed, 135 installed packages | [full install](final-install.txt) |
| `npm run typecheck` | Passed, strict whole project + exact-optional core; dependency declarations checked | [output](final-typecheck.txt) |
| `npm run lint` | Passed, no reported warnings/errors | [output](final-lint.txt) |
| `npm run build` | Passed | [output](final-build.txt) |
| `npm test` | **33 passed, 0 failures/cancellations/skips**; actual duration 66,713 ms | [actual output](final-tests.txt) |
| `npm audit --json` | 0 known vulnerabilities | [actual JSON](final-npm-audit.json) |
| `npm ci --omit=dev --ignore-scripts --no-fund` | Passed after client moved to production dependencies; 44 installed packages | [output](production-install.txt) |
| `node dist/src/qa.js --demo` on production-only install | Exit 0, 4 synthetic model steps, 2 actual read-only tool calls, proposal denied in headless mode | [JSON](production-demo.json), [stderr capture](production-demo-stderr.txt) |

Clean setup and production-packaging artifacts originate in WBS 7.1. Its dependency-classification correction changed no package version; the production-only smoke ran before final-review Git lookup/WCAG reference/fixture refinements. A full clean install was restored and audit rerun. WBS 7.3 refreshed the final typecheck/lint/build and 33-test outputs after all source changes; that suite includes the real CLI demo again. The stderr artifact was captured by Windows PowerShell as a formatted NativeCommandError record for benign informational stderr despite exit 0; it was transcoded from UTF-16 to UTF-8 with line endings/trailing whitespace normalized; diagnostic wording is unchanged. Other saved console output has trailing blank lines normalized only. Historical scanner-only reports remain labeled as that earlier increment.

## Requirement coverage and actual evidence

| Requirement | Verified behavior / test files |
| --- | --- |
| Typed MCP 2026-07-28 | Actual official client/child and custom reviewed-host transport negotiate exact revision and modern era; legacy opening rejects -32022; stdout framing/startup failures tested in `transport.test.ts` |
| Three typed tools | Exact tool names/hints true/true/false, strict invalid input rejection and structured output parsing through real MCP in `integration.test.ts` |
| Secret masking + authorized read-only scanning | AST/regex positives, placeholders, env Git states/rename/spaces, binary/limits, roots/traversal/junction/hard-link defenses; full byte snapshots including Git index in detector/files/scan/integration tests |
| Playwright supported tree + WCAG | Real ARIA snapshots, structured axe AA findings on bad fixtures; good fixture has no detected violations at 320/768/1440px with zero observed console issues/overflow; heading order/incomplete results separated in browser/audit tests |
| URL/browser security | Exact loopback IDs, non-HTTP/DNS/userinfo/query rejection, redirect/resource/script/POST/popup blocking, private value withholding, cancellation/error/success cleanup and zero retained counters in `browser.test.ts` |
| Human approval execution boundary | Native pre-invocation decision plus independent source-bound server permit; positive/denied/wrong-ID/forged input/direct-no-IPC/stale/expiry/replay/headless paths in approval/proposal/operator/integration tests |
| Unified diffs / no autonomous project changes | Apply only to in-memory copies for assertions, preserve CRLF, `applied:false`, original filesystem/index unchanged in proposal/integration tests; no runtime write/apply/shell tool |
| 15-step termination | Repetitive deterministic model makes exactly 15 calls; approval resumes share budget, pending fifteenth-step proposal does not execute, denials do not reprompt in `agent.test.ts` |
| Local demo + configuration | Actual CLI/host headless smoke, documented exact consent phrase with scripted input; provider keys filtered from MCP child; `operator.test.ts` and production demo evidence |
| Required docs/root guidance | README, env example, contracts, AI audit, WBS, root AGENTS; final document/history review recorded in WBS 7.2/7.3 |

## Focused visual/keyboard review

A standalone controlled-fixture harness pressed Tab and saved renders at mobile/desktop. AI visual review found the original inline layout crowded its 3px outside focus ring; the fixture was spaced and rerendered. Corrected [mobile](focus-mobile.png) and [desktop](focus-desktop.png) images show visible focus with clearance from label/button. [Before mobile](focus-mobile-before.png), [before desktop](focus-desktop-before.png), [before observations](focus-review-before.json) and [corrected observations](focus-review.json) are retained. Both final observations report focused INPUT, solid 3px black outline, no horizontal overflow/console issues and zero retained browser/context counters. This is AI visual inspection plus scripted keyboard input, not an external human or screen-reader conformance test. Screenshot files were written by the explicit verification harness, not by an exposed MCP tool.

[WBS/Git review](history-review.md) maps all task commits and scope.

## Scope and honest limits

- No live provider credentials/model configuration were present. SDK models/consent ports are synthetic; MCP transport, Git and headless browser operations are actual executions. No external human approval session was observed.
- Static CSP-isolated documents only: target scripts/resources/frames are blocked, so runtime React/HW1 flows are not audited. Controlled fixtures satisfy the requested target choice. Complete manual keyboard/focus/screen-reader/semantic/reflow/contrast-exception review remains necessary; zero automated violations is not WCAG certification.
- Secret scanning is heuristic and bounded; dynamic/encoded/unknown/short secrets or excluded content may be missed. Canonical checks do not eliminate malicious concurrent replacement; use operator-controlled roots. GET targets must be safe read-only endpoints. A local parent process owner is trusted and can replace its own host; this is not remote multi-tenant authorization.
- No browser UI is delivered: Lighthouse Performance/Accessibility/Best Practices/SEO scores are **inapplicable**, not 100s. Intentionally bad fixtures are audit inputs.
- Verification ran on Windows only. Original Part 2 Slide 31 materials were unavailable. Those gaps are not represented as passed checks.

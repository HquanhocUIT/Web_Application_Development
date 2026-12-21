# HW1 frontend verification — 2026-12-21

Historical snapshot before Pusher completion; see [final requirement review](requirements.md) for current results. The audit helper now writes current reports to `verification/realtime`, preserving the files linked here.

Implemented WBS 1.4, 4.1, 4.2 and frontend-quality leaf 6.2.1. Only HW1 was changed. Compatible previous-lab auth/upload/dialog/deduplication patterns are adapted locally; the reuse table and remaining tasks are in [the WBS](../TASK_DECOMPOSITION.md).

## Observed checks

Environment: Windows, Node 24.12.0, npm 11.21.3, installed Playwright Chromium; mongod 8.2.6 disposable Replica Sets. Commands ran from `Lab6_HW/HW1` with the isolated ignored Node/npm runtime on PATH and `MONGOMS_SYSTEM_BINARY` pointing to the existing executable (only its executable is reused).

| Command | Result |
| --- | --- |
| `npm run typecheck` | Passed, strict client/server/test TypeScript |
| `npm run lint` | Passed |
| `npm run test:client` | 33 passed across 8 files |
| `npm test` | 30 passed, including real MongoDB indexes/transactions/order/idempotency |
| `npm run test:e2e` | 20 passed, 1 worker, about 1 minute |
| `npm run build` | Passed, client and compiled server |
| `node --import tsx tests/fixtures/audit-frontend.ts` | Development/production console observations and desktop/mobile Lighthouse completed |

Feature browser tests cover native Story modal navigation, Tab boundaries, Escape/focus return, source/category/search/saved controls, local pressed reactions, actual paginated backend reads, empty/error/retry states, refresh deduplication, selected-file preview/removal, post persistence across reload, native FormData uploads, intermediate byte progress, policy renewal, 401 handling, rollback/retry, cancellation and logout cleanup. Demo content is fictional, validated, local and never used to seed the database. Community posts retain canonical `_id` keys and validated response shapes.

The HTTPS fixture uses production Express routes/services and an actual temporary MongoDB Replica Set, with explicitly fake identity/storage/Pusher adapters. This establishes frontend/backend integration locally, not live cloud acceptance. Normal-flow browser warning/error collections were empty; deliberate HTTP rejection cases retain/assert expected 401/403/503 resource diagnostics. Node test-runner NO_COLOR/FORCE_COLOR warnings are terminal environment diagnostics, separate from browser console warnings.

## Accessibility and responsive evidence

Seven axe-core 4.14 scans used WCAG 2 A/AA, 2.1 A/AA and 2.2 AA tags without disabling rules. All reported zero violations: desktop/mobile demo, Story dialog, auth errors, composer errors, selected preview and canonical backend image post. Original JSON files are under [frontend/axe](frontend/axe).

Keyboard tests verify skip link, Story controls, native modal focus containment and restoration, keyboard composer reachability and focus on the first invalid auth/upload field. Reflow checks pass at 320/390/768/1440 pixels, with horizontal scrolling limited to the intended Story strip; 200% root text resize at 1280px has no page overflow. Visible buttons meet at least 24×24 CSS pixels in the checked viewports; primary controls use 44px minimum height. Reduced-motion checks and rules disable animation/transitions. Semantic landmarks, visible focus, native labels, associated errors, `aria-pressed` toggles and content-derived Story names were reviewed. Story captions use opaque dark backgrounds so illustration colors cannot undermine contrast. Tiles scale with root text size and their caption bounds remain inside each tile at 200%. The mobile scan also exercises pressed Like/Save states with stable visible labels.

Reviewed screenshots: [desktop](frontend/desktop.png), [mobile](frontend/mobile.png). Automated checks and visual/keyboard review do not constitute a formal WCAG certification. No screen-reader product audit, all-browser matrix or live user-content audit was executed. Uploaded videos require content-specific captions/audio-description review; arbitrary uploads cannot be certified by the interface's automated checks.

## Production Lighthouse and console

Actual production Vite preview at `http://127.0.0.1:4173/`, default fictional demo, no live configured session. Lighthouse 13.9.1, headless Playwright Chromium, standard desktop preset and default mobile throttling, no disabled category audits. Order below is Performance / Accessibility / Best Practices / SEO.

| Run | Desktop | Mobile |
| --- | --- | --- |
| Before static-resource/image corrections | 100 / 100 / 96 / 92 | 99 / 100 / 96 / 92 |
| Static-resource correction, 03:31 UTC | 100 / 100 / 100 / 100 | 96 / 100 / 100 / 100 |
| Final toggle-label/text-resize build, 03:37 UTC | 100 / 100 / 100 / 100 | 99 / 100 / 100 / 100 |

Generated [desktop HTML](frontend/lighthouse/desktop.report.html) and [JSON](frontend/lighthouse/desktop.report.json), [mobile HTML](frontend/lighthouse/mobile.report.html) and [JSON](frontend/lighthouse/mobile.report.json), [parsed summary](frontend/lighthouse-summary.json), [before reports](frontend/lighthouse/before), and [intermediate reports](frontend/lighthouse/static-resource-fix) are retained. The missing favicon, SPA fallback at robots.txt, and unsized images were corrected. The mobile 100 performance target remains unmet: the final report measures 140ms total blocking time and about 1.8s LCP, with unused-JavaScript/render-blocking diagnostics. Timing scores vary across runs; all three observed runs are retained and no aggregate score is inferred. Signed-in/cloud flows were not Lighthouse-measured. JSON report data is preserved as generated; only trailing whitespace in the HTML reports was normalized for the Git whitespace check.

The audit helper observes the actual development and production entries for demo loading, Story navigation/Escape, Like, Save and Saved filtering. Both [development](frontend/development-console.json) and [production](frontend/production-console.json) recorded empty warning/error/pageerror arrays. Fixture browser tests separately cover configured auth/upload/feed flows.

To reproduce, use Node 24.12+/npm 11, install lockfile dependencies and Playwright Chromium, then run the commands above. Browser/backend tests require mongod and browser fixtures require OpenSSL (see README). The standalone console/Lighthouse helper needs ports 4173/4176 free and a production build; no cloud credentials are required for its default demo scope. It overwrites the current audit files, leaving the before/intermediate report directories untouched. Browser scans write fresh JSON/screenshots to ignored `test-results`; preserved evidence here is copied from the passing run.

## Remaining boundaries

Live Firebase authentication, bucket CORS/versioning/expiry and two-client Pusher delivery are unverified. Browser Pusher delta-sync remains WBS 5.2; the current Community feed offers explicit Refresh. The original Part 2 Slide 30 contract was not located. The pre-existing required Mongoose 8/driver audit limitation remains disclosed in README. These results do not claim production deployment, all-content accessibility, a clean dependency audit or completion of the whole homework.

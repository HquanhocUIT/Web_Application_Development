# Observed findings and fixes — 17 December 2026

## HW1: filters did not change the active reel

Before: `const selectedReel = evidence.reels[0];`. The grid filtered correctly while telemetry/video and Endorse still targeted the first unfiltered record.

After: `const selectedReel = evidence.filteredReels[0];`. A browser regression switches to TanVuu/Final and checks its FPS/recoil. The real API audit also endorsed that filtered record, confirmed persistence after reload and rejected a duplicate with HTTP 409.

## HW1: mobile dashboard was clipped

Before: the desktop `.app-frame { height:100dvh; overflow:hidden }` also applied to the vertically stacked mobile layout. At 390px the screenshot ended at the video, hiding the dashboard below it.

After: the mobile frame uses `height:auto; overflow:visible`. The capture script scrolls to Endorse and asserts `toBeInViewport()` before taking a separate mobile evidence/dashboard screenshot. It passes with no horizontal overflow or axe violations.

## HW2: consent dialog focus escaped

Before: the alertdialog used `aria-modal`/autofocus but had no Tab trap or trigger-focus restoration.

After: a scoped effect focuses the first button, cycles Tab/Shift+Tab within the dialog, removes its listener on cleanup, and restores the triggering control. The browser checks confirm the cycle, Escape, unchanged denied draft and returned focus. Native WebMCP execution verifies decline/accept independently.

## HW2/HW3: narrow headers overflowed at 320px

HW2's header included the navigation, status chip and avatar. HW3 placed its brand and both controls on one row. DOM measurements showed horizontal overflow.

HW2 now hides the decorative demo chip on narrow screens and reduces 360px header spacing. HW3 wraps actions onto a second row below 380px. All three apps pass overflow checks at 320, 390, 768 and 1440px.

## HW3: long message history stretched the entire page

The live 22-message test exposed unbounded conversation growth: `min-height:600px` remained on the chat content while the page used only a minimum height.

The app now uses a viewport-height shell, shrinkable chat/content/message areas, a fixed composer, and a DOM effect that scrolls the latest message into view. Real Google sign-in and two-tab Pusher delivery were rechecked after this build.

## Missing resources and external dependencies

Reviewing the rendered Word screenshots also exposed a stale autoplay warning after the video was already playing. ReelCard now clears that warning on the native play event and ignores AbortError caused by a source change. The updated browser suite checks that a playing video has no playback notice.

Initial Lighthouse runs reported missing favicons and failed media requests (Best Practices 96). Added SVG favicons to all apps and robots.txt where absent; bundled the original MDN CC0 flower sample with attribution and allowed same-origin video paths in the HW1 model/seed. Removed HW3's remote font import so it uses its installed/system font fallbacks. Final desktop category scores are 100/100/100/100; actual reports retain diagnostic suggestions.

## Tool and environment observations

Final HW3 startup work split the Firebase Auth and Pusher SDKs from the initial UI bundle (about 392 kB -> 263 kB before compression). Auth initializes from the provider effect, preserves the existing persistence choices, and supplies the popup resolver explicitly when Google sign-in is requested, avoiding an unnecessary auth helper iframe at page startup. Pusher loads only when a signed-in room acquires the shared client; an obsolete async acquisition releases its client instead of leaving a connection behind. Express now applies standard gzip compression to production responses. The optimized authentication/realtime path was checked again with the real Google account and services.

- Lighthouse was already installed in Lab3_HW. The old claim that Lighthouse was unavailable was no longer current; no files in earlier labs were modified.
- A first harness route order made HW3 return its API 404 before static UI handling; the audit harness was corrected before valid UI measurements. Invalid navigation runs were not treated as scores.
- Native Chrome WebMCP returns serialized JSON from executeTool in this build. The check script now decodes it before assertions; the production tool behavior was correct.
- The initial Playwright/axe harness used `browser.newPage()`; axe required an explicit BrowserContext. This was corrected before recording passing WCAG checks.
- Concurrent local work caused Lighthouse timing variance. Final measurements were taken after build/tests completed; scores are specific measured runs, not guarantees.
- Automatic approval review rejected creating a Firebase custom test token through IAM. That route was not retried. All live chat tests instead used the app's real Google OAuth flow through the user's School session. No private service-account key or custom authentication token was created.

## Verified outcomes and remaining scope

HW1 9/9 tests and 5/5 browser tests; HW2 9/9 tests and typecheck; HW3 5/5 tests; all builds pass. HW1 concurrency: 1 success, 11 conflicts, 1 stored signature/counter. Axe WCAG AA scans: zero violations at desktop/mobile for all apps. Native WebMCP and real Google/MongoDB/Pusher checks pass. Each desktop Lighthouse report scores 100 in Performance, Accessibility, Best Practices and SEO.

HW3's frontend was deployed to Firebase Hosting and checked for HTTP 200/rendered UI. Its Express backend and database still run locally. A full public backend/database deployment is not claimed.

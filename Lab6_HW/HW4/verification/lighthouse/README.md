# Actual HW4 production Lighthouse reports

Executed2026-12-26 Asia/Saigon; native UTC fetch timestamps, tool/browser versions, exact URL, default profile/throttling settings, source commit/dirty paths and exact frontend build hashes are in every summary. Each directory retains actual raw JSON and HTML (HTML trailing display whitespace only normalized for Git). All runs use Chromium161 via Playwright and Lighthouse13.9.1, normal sandbox and default simulated mobile/desktop settings. No audits, CPU throttling or required functionality were disabled.

Scope: actual HW4 production frontend served by the actual Express app with security headers on owned loopback4189. Backend authentication is injected/synthetic and the default frontend has no Firebase configuration, exactly as before optimization; no live token/provider/expired signature acceptance is inferred. Firebase sign-in remains implemented and lazy-loaded when configured. The configured production-bundled frontend is tested separately with controlled service responses, including actual SDK sign-in and real signing route/native FormData.

| Run | Profile | Performance | Accessibility | Best Practices | SEO | LCP ms | TBT ms | CLS |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| [before](before/summary.json) | mobile | 96 | 100 | 100 | 100 | 761.55 | 214.23 | 0 |
| [before](before/summary.json) | desktop | 100 | 100 | 100 | 100 | 207.18 | 65.41 | 0 |
| [optimized](optimized/summary.json) | mobile | 99 | 100 | 100 | 100 | 817.70 | 97.65 | 0 |
| [optimized](optimized/summary.json) | desktop | 99 | 100 | 100 | 100 | 217.19 | 104.91 | 0 |
| [mini](mini/summary.json) | mobile | 98 | 100 | 100 | 100 | 779.01 | 164.00 | 0 |
| [mini](mini/summary.json) | desktop | 100 | 100 | 100 | 100 | 211.91 | 0.00 | 0 |
| [final-1](final-1/summary.json) | mobile | 80 | 100 | 100 | 100 | 626.15 | 837.00 | 0 |
| [final-1](final-1/summary.json) | desktop | 100 | 100 | 100 | 100 | 169.58 | 1.50 | 0 |
| [final-2](final-2/summary.json) | mobile | 98 | 100 | 100 | 100 | 625.66 | 178.50 | 0 |
| [final-2](final-2/summary.json) | desktop | 100 | 100 | 100 | 100 | 167.79 | 0.00 | 0 |
| [final-3](final-3/summary.json) | mobile | 95 | 100 | 100 | 100 | 634.50 | 247.00 | 0 |
| [final-3](final-3/summary.json) | desktop | 100 | 100 | 100 | 100 | 169.11 | 3.50 | 0 |
| [reviewed-1](reviewed-1/summary.json) | mobile | 81 | 100 | 100 | 100 | 624.71 | 800.00 | 0 |
| [reviewed-1](reviewed-1/summary.json) | desktop | 100 | 100 | 100 | 100 | 165.93 | 0.00 | 0 |
| [reviewed-2](reviewed-2/summary.json) | mobile | 99 | 100 | 100 | 100 | 628.90 | 99.00 | 0 |
| [reviewed-2](reviewed-2/summary.json) | desktop | 100 | 100 | 100 | 100 | 169.25 | 0.00 | 0 |
| [reviewed-3](reviewed-3/summary.json) | mobile | 99 | 100 | 100 | 100 | 628.03 | 99.00 | 0 |
| [reviewed-3](reviewed-3/summary.json) | desktop | 100 | 100 | 100 | 100 | 167.21 | 0.00 | 0 |

## Changes and measured limits

Baseline monolithic React/Zod entry and uncompressed static delivery were replaced with module-preloaded React/validation chunks and normal static compression. The client/shared response validators use supported Zod Mini4.6.7 checks with the same strict fields, bounds, formats, trimming and refinements; explicit invalid-boundary regressions prevent validation weakening. Validation chunk decreased from85.61kB to23.53kB. Firebase remains a lazy import for sign-in, rather than an initial download. Server-only libraries/secrets are absent from the browser dependency graph.

The small entry stylesheet is inline with an exact server-generated CSP SHA256 hash, removing its render-blocking request; self-only script policy remains and neither unsafe-eval nor unsafe-inline is added. Generated SVG illustrations retain their drawings; tiny embedded text was removed, with visible captions and exact image alt preserved. UTC dates derive directly from validated UTC ISO fields, preserving the formatted day without unnecessary locale/time-zone conversion. Panel layout/style containment preserves natural content and keyboard access; no offscreen content hiding was used.

Three initial repeated samples were declared in final-plan.json; all are retained, including mobile80. Additional rendering adjustments led to a separately predeclared last-plan.json with reviewed-1/2/3. These final-source samples have mobile Performance81/99/99 (median99, range81?99) and desktop100/100/100. Every Accessibility/Best Practices/SEO score is100. Thus the mobile Performance100 target is NOT achieved. The81 outlier includes a large unattributed main-thread task; its cause is not established. Remaining audit findings are blocking/unused framework code and dependency chains. No provider, security setting or test was weakened to obtain a score; no best-only presentation or further score chasing is used.

The last report measured mobile LCP628.032ms/TBT99ms/CLS0 and desktop LCP167.213ms/TBT0/CLS0. Navigation Lighthouse does not measure INP; no field vitals or live-service result is claimed. A separate native-date diagnostic did not establish the root cause of blocking: Intl15.3ms versus native-Date27.4ms in one fresh page each, same display strings. It is retained only as a diagnostic, not a general benchmark or proof of causality. A later direct ISO formatter has explicit date-boundary tests.

Full human screen-reader/cross-browser WCAG2.2AA conformance remains unverified. Earlier browser axe incompletes are retained with computed contrast review. Per-run client build hashes are exact; dirty-path lists in early summaries cover selected runtime paths, not a complete historical source snapshot. Final full-source fingerprints and regression evidence are linked from the final README/audit. These are local production audits, not a public deployment or real Cloudinary/Firebase acceptance.

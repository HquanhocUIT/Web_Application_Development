# HW6 fresh production Lighthouse - 2026-12-28

All actual attempts are retained. This measures the production **dist-monitoring** dashboard, real Sentry SDK enabled at1.0 tracing, synthetic DSN and bounded local receiver on http://127.0.0.1:4198/. It includes the tracker, standings, results and Stories. No audits/security/sandbox or required instrumentation were disabled. The server applies generated strict CSP/security/cache headers and normal gzip.

| Stage | Viewport preset | P/A/BP/SEO | LCP ms | TBT ms | CLS |
| --- | --- | --- | --- | --- | --- |
| before | mobile | 93/100/100/100 | 744.842 | 324 | 0.001274190 |
| before | desktop | 100/100/100/100 | 168.048 | 4.5 | 0.001291080 |
| after-layout | mobile | 94/100/100/100 | 725.834 | 299 | 0.000000000 |
| after-layout | desktop | 100/100/100/100 | 165.517 | 5 | 0.001203862 |
| after-bootstrap | mobile | 96/100/100/100 | 816.409 | 230 | 0.000000000 |
| after-bootstrap | desktop | 100/100/100/100 | 165.188 | 0 | 0.001291080 |
| after-utc | mobile | 98/100/100/100 | 740.378 | 173.5 | 0.001274190 |
| after-utc | desktop | 100/100/100/100 | 166.923 | 0 | 0.001291080 |
| after-stories | mobile | 100/100/100/100 | 625.219 | 67.5 | 0.000000000 |
| after-stories | desktop | 100/100/100/100 | 165.450 | 0 | 0.001291080 |

The final stage is **after-stories**, not a best-of selection. Both presets score100/100/100/100 in their actual final run; this is not a guarantee of repeatability. Native framework/SDK coverage and startup CPU/dependency diagnostics remain. Navigation Lighthouse does not measure INP; TBT/max-potential-FID are not INP. Actual interactive INP at390/1440px is saved separately in ../interactive-2026-12-28/summary.json and regression SDK distributions.

The final Story change avoids scrolling the inert background carousel during modal navigation and removes decorative backdrop blur while preserving the modal, focus, keys and all content. The first traffic replay INP200ms miss remains saved; no single timing cause is proven.

Changes: browser content-visibility:auto/remembered intrinsic sizing for below-fold panels preserves semantic DOM/focus; early Sentry initialization precedes a separate dashboard bootstrap module; fixed English UTC display uses native UTC fields instead of three eager ICU constructors. Four equivalence cases cover existing Intl behavior including leap day/offset rollover and invalid values. These sequential single-run measurements support observed change, not an isolated causal proof or stable score/field percentile. The CPU diagnostic is retained separately and is not a Lighthouse/vitals report.

Each stage summary.json records actual command, URL/time/version/config/throttling/user agent, scores/metrics/diagnostics, source HEAD and exact compiled build hashes. Stage files .json.gz/.html.gz losslessly preserve original reports and raw/compressed SHA256. Source changes after the recorded HEAD are preserved in source-changes.patch.gz; earlier intermediate hashes identify those distinct builds. Final compiled-byte comparison against the clean regression rebuild is recorded in the final review.

Application/build/server/CI: actual Node20.20.2/npm10.9.0. Measurement: external current Lighthouse13.9.1 on Node24.12.0 with installed matching Playwright Chrome161. This keeps the obsolete vulnerable Lighthouse12 tree outside the Node20 app/CI graph. The external tool is read-only to its existing installation; no prior homework changed. Default mobile and --preset=desktop, all four categories, standard headless flags; full exact commands/settings are in each summary.

To reproduce: install the owning HW6 lock on Node20, npm run build:monitoring, run node --import tsx tests/support/serve-monitoring.ts. With a current compatible external Lighthouse CLI/browser, run its recorded command against4198, writing a fresh output directory. Never overwrite a saved attempt. The included measurement-harness.py is the actual host-specific orchestrator, not a portable app dependency. Decompress any report with Python gzip.decompress; preserve the compressed original. This controlled HTTP/local synthetic environment does not establish real hosting, physical mobile behavior, external ingestion or field p75.

Baseline provenance: before is a fresh Lighthouse execution of the existing accepted Node20 production monitoring bundle; frontend code had not changed at follow-up start. It is not a claim of a fresh compilation after the deployment-doc task. sourceCommit records checkout HEAD, while exact build hashes identify measured bytes. Every after stage was actually rebuilt following its code change; the final clean rebuild matches after-stories.

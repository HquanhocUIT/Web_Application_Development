# Actual HW6 production Lighthouse measurements

Measured 2026-12-27 UTC / 2026-12-28 Asia/Saigon. Target: actual Node20-built production monitoring bundle, fictional Man Dan FC demo, real Sentry SDK/browser tracing1.0 and explicit web-vitals, synthetic DSN/local receiver. This is not hosted telemetry, a verified real feed or a production field-percentile result.

| Profile | Performance | Accessibility | Best Practices | SEO |
| --- | --- | --- | --- | --- |
| Mobile defaults | 95 | 100 | 100 | 100 |
| Desktop preset | 100 | 100 | 100 | 100 |

[Actual summary/config/commands/build hashes](summary.json). Raw [mobile JSON](mobile.report.json.gz), [mobile HTML](mobile.report.html.gz), [desktop JSON](desktop.report.json.gz), [desktop HTML](desktop.report.html.gz) are losslessly gzipped; raw/compressed SHA256 and original C-drive output location are retained. No report or score is edited. Decompress with Python gzip and open HTML; e.g. python -c "import gzip,pathlib; p=pathlib.Path('mobile.report.html.gz'); p.with_suffix('').write_bytes(gzip.decompress(p.read_bytes()))" from this directory.

Actual Lighthouse13.9.1/HeadlessChrome161, standard mobile defaults and --preset=desktop, normal sandbox, all four categories, no skipped audits or runtime warnings. Application/static collector Node20.20.2; external measurement CLI Node24.12.0. The current prior installed Lighthouse CLI was used read-only; no other homework source/manifest was modified. The Node20 application/CI package does not install the old vulnerable Lighthouse toolchain. Exact executable paths/flags/URLs/fetch times/user-agent/config/throttling are in summary.json; server.log and CLI logs are actual outputs.

Mobile LCP715.8881ms, CLS0.0012741904104281, TBT249ms. Desktop LCP165.664ms, CLS0.001291080378772888, TBT0ms. Both LCP/CLS goals met in these navigation sessions. Navigation Lighthouse does NOT measure INP; use actual interactive callback distributions in explicit-vitals-corrected and final evidence. TBT/legacy potential-FID diagnostics are not INP.

Mobile Performance remains5 points below100; total blocking time, roughly60KiB estimated unused framework/SDK JS and the dependency tree are retained diagnostics. Coverage in a happy-path scan includes required but unexercised React/error/tracing code; functionality/security was not removed to inflate scores. Scores from a single local simulated profile are not deployment, real traffic, field p75 or complete WCAG conformance. The final Node-only env/header correction preserves the measured compiled assets; final integrity review checks the recorded build hashes rather than claiming an unexecuted new run.

# Final local regression evidence

2026-12-21, Node 24.12/npm 11, isolated real mongod 8.2.6 Replica Sets.

Clean lockfile install, typecheck, lint, 45 client tests, 30 backend tests, 25 Chromium browser tests and production build passed. Terminal transcripts are adjacent `.txt` files, converted to UTF-8 with trailing whitespace normalized. `test-e2e-first-run.txt` retains the initial 24-pass/1-fail refresh regression; `test-e2e.txt` is the corrected full run. Deprecation/install-script and NO_COLOR/FORCE_COLOR terminal diagnostics are retained and do not represent browser console messages. No live Firebase/S3/Pusher acceptance is claimed.

[Final requirement matrix, service boundaries and metrics](../requirements.md) link the full evidence. Current axe scans, screenshots, console observations, dependency audit and production Lighthouse reports are alongside these transcripts.

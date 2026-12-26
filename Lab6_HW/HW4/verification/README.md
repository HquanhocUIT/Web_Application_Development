# HW4 backend verification

Actual Node24.12/npm11.7 local verification on2026-12-26: fresh npm ci --ignore-scripts, no-emit, lint,31 Vitest tests and build passed. tests.json is native Vitest output; npm-audit.json reports0 known vulnerabilities. PowerShell initially redirected the audit JSON as UTF16; converted encoding to UTF8 without changing JSON data. The npm install notice about transitive node-domexception is retained as an installation notice, not a fabricated browser console finding.

source-hashes.json fingerprints server/shared/client/tests/config at the tested source. HTTP tests run Express locally and invoke Cloudinary's real signing SDK with a synthetic secret; injected Firebase outcomes avoid using real credentials. Upload tests inject XHR byte events and inspect native FormData. These are not actual browser network, live storage or one-hour provider rejection receipts. Local time tests cover exact expiry boundaries, not provider-side time enforcement.

The user explicitly stated live configuration is unavailable. WBS3.2 is Blocked; EvidencePostCard/UI/full-homework checks remain planned. No Lighthouse, AA or zero-browser-console result is claimed for this backend/library increment. Read README.md and AI_Failure_Audit.md for setup, actual observed lint failure/fix, public/private settings and security limitations.

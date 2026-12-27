# HW6 deployment runbook

No HW6 deployment or live URL is currently verified. This configuration is a static hosting candidate, not a publication receipt. HW3's site identity and private URL are not reused.

Use the owning Node20.19+ package/lockfile. For Netlify repository import, explicitly select **Lab6_HW/HW6** as base and package directory so its netlify.toml is discovered; confirm the resolved build base is that directory and publish output is its **dist**, not the repository root. The checked-in configuration pins Node20.20.2/npm10.9.0 and runs clean install, typecheck, lint, Vitest and production build. The root GitHub Actions HW6 job additionally runs the required headless browser gates. A successful static-host build alone does not prove those gates passed.

Set only public VITE variables from .env.example through scoped host configuration; rebuild after changes. Default fictional demo works without backend credentials. Live mode requires an independently authorized same-origin /api/football BFF implementing CONTRACTS.md. This static package does not provide that BFF. Do not enable live mode until it is deployed and verified. Do not put provider keys in VITE variables.

A real public Sentry DSN enables tracing at1.0. Leave VITE_SENTRY_TUNNEL blank for direct ingest unless a real trusted /monitoring/envelope service is deployed. The local tests/support receiver is never a production endpoint. Optional lab API origin only allows tracing/CSP; it is not a data adapter. Keep SENTRY_AUTH_TOKEN server-only; source-map upload is not implemented.

Publish only the ordinary **dist**, never dist-monitoring, test-results, verification, artifacts, node_modules, .env files or repository source. The generated dist/_headers supplies strict CSP with exact stylesheet hashes, nosniff, privacy policy and asset/data caching. Netlify consumes this file for static assets. On another host apply equivalent headers; Vite preview is not a production header server. There is no catch-all rewrite that could hide missing API/tunnel routes behind HTML. Default app uses the root route only.

Before promotion: verify the exact source SHA and corresponding completed quality-gate job; run production and enabled-SDK browser regressions; inspect public output for secrets/maps; verify HTTPS, headers, asset types, demo label, responsive keyboard Stories, refresh, and actual Sentry receipts if configured. Keep preview sites private/access-controlled and never expose PR credentials. Browser/system dependencies are installed by GitHub Actions, not by the static build command.

After promotion record the real URL, source/build hashes, host receipt and HTTPS/header/browser checks. For live monitoring verify project/environment/release and numeric LCP/INP/CLS units. Absence of hosted telemetry is a blocker, not a zero. Roll back by promoting the previous verified immutable deploy and recheck headers/football/Stories/monitoring. Do not automatically promote untrusted PR builds.

The optional scripts/prepare-release.ts only packages a candidate in a validated GitHub context; it does not run/check CI. Its manifest leaves checksPassedBeforePackaging null. The operator must inspect the matching real run before publishing.

Configuration references checked2026-12-28: [Netlify monorepos](https://docs.netlify.com/build/configure-builds/monorepos/), [file-based configuration](https://docs.netlify.com/build/configure-builds/file-based-configuration/), [custom headers](https://docs.netlify.com/manage/routing/headers/). Configuration discovery and hosted execution have not been tested on Netlify.

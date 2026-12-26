# HW4 AI failure audit (incremental)

Planning preceded implementation. The previous session's temporary Node/npm shim was missing; no install/test success was inferred. Recreated HW4-specific temporary runtime shims using the existing portable Node24.12/npm11.7. Actual implementation/test failures and outcomes will be recorded as observed. No live Cloudinary/Firebase result is claimed.

## WBS2.1 observed lint failure

ESLint rejected the unused fourth Express error-handler parameter in server/app.ts. Express needs four arguments for error middleware; used next(error) when headers are already sent, preserving that contract rather than suppressing the rule. Reran no-emit/lint/build and19 tests successfully. Native Cloudinary2.12.1 API signing was executed with synthetic credentials; Firebase tests inject synthetic verifier outcomes. No remote upload or provider expiry check was performed.

## WBS3.1 verification and limitations

No additional implementation/test failure was observed in this task. Replaced an arbitrary retry-test sleep with an assertion waiting for the second send invocation. Final no-emit/lint/build and31 tests pass; actual report verification/tests.json, audit0 known vulnerabilities. Native FormData is inspected; upload progress/error events are synthetic EventTarget events injected into the XHR adapter. This validates event wiring and cleanup, not actual browser or provider network throughput. No Lighthouse/AA/browser-console result is claimed before a frontend exists. Local expiry tests cover the exact one-hour boundary and future clocks; they do not prove remote provider rejection. User explicitly confirmed no live credentials and requested recording the live checks as blocked. No actual live upload/expiry result or Firebase production token verification was fabricated. API secret is used only in server code; browser module imports only shared public response contracts. Full HW4 remains incomplete pending component/UI and live-service tasks.

## HW4 frontend observed failures (4.3)

An edit helper used a repository-relative path while already in HW4; it failed without editing package.json. Corrected the owning cwd and removed an unused test helper caught by no-emit. First actual browser run:8 passed,2 failed. The toggle test retained a label-based locator after the label correctly changed to Evidence Verified; changed the assertion to the new name. The200% text test exposed real header overflow (brand426px and last nav item336px on320px viewport). Inspected actual element bounds in Chromium, added wrapping/min-width constraints/full-row mobile brand. Before raw reports/traces are retained in verification/ui-before; rerun results determine acceptance. No failed run is called successful.

## Lighthouse and evidence handling (5.1)

Generated Playwright error-context Markdown had trailing spaces; the staged whitespace gate rejected the4.3 commit. Normalized display-only trailing whitespace and committed the scoped browser task before measurement. A measurement command initially ran from the repository root and failed ENOENT; corrected the owning directory and did not infer a score from that command. Actual raw Lighthouse history is in verification/lighthouse/README.md.

Baseline mobile96/100/100/100, desktop100/100/100/100. Compression/chunk splitting initially produced99/100/100/100 on both; Zod Mini reduced validation bytes with all validation tests retained. Removing the render-blocking stylesheet preserved strict CSP through exact hashes. Early-paint/CPU variability produced mobile80/98/95, so no100 claim was made. Final-source preregistered repeats measured mobile81/99/99 (median99), desktop100 each; all other categories100. Large unattributed blocking tasks remain unexplained. A small native-Date diagnostic was inconclusive (Intl15.3ms versus Date27.4ms), not proof that either caused the outliers. Final direct ISO formatting preserves exact UTC days and has dedicated year/leap-boundary tests. No functionality, auth checks, security policy or CPU throttle was removed to game the target. Final mobile Performance remains below100 and every run is retained.

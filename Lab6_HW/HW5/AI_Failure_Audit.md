# HW5 actual AI failure audit

Planning8371307 preceded implementation. Initial independent install failed ENOSPC on full driveD; it is not a successful dependency verification. Automatic approval review rejected recursive removal of the generated partial dependency directory (blocked by policy; no further reason). Reversible compression freed no useful space. Preserved the entire partial directory intact onC with native Move-Item after verifying both absolute paths; this reclaimed about38MB. Installed the independent owning manifests/lockfile onC and linked only HW5/node_modules to that store. No earlier homework was changed and no denial was bypassed by deleting through another tool. Current-host linkage/storage limits will be documented; a regular npm ci remains the normal setup when disk space is available.

Verified Node24.12.0/npm11.7.0; baseline typecheck, lint, build and33 tests passed, including modern SDK negotiation, actual Playwright, masked scanning, approval and15-step synthetic agent limits. This is fresh HW5 execution, not a reused HW2 report. Live provider/model use is not claimed.

## 3.1 observed test failure

First scoped proposal/approval run:6 passed,1 failed because test/hw5-apply.test.ts attempted an unprivileged Windows file symlink (EPERM). This did not demonstrate a writer escape or a passed link test. Replaced that fixture with a supported directory junction on Windows (directory symlink elsewhere) and added an ordinary hard-link rejection case; no OS security setting was changed and the case is not skipped. Original failure output is in the implementation transcript, not a reconstructed raw log. Rerun acceptance is recorded in the WBS.

## 3.2 observed lint failure

ESLint rejected an unused destructured _routeId in src/review-patch.ts. Reused the actual routeId in the read-only audit request while retaining only source-operation fields for the mutating call. No suppression or compiler setting change was used. The first run stopped at lint; it was not a successful integration run. Rerun results follow in WBS.

## 3.2 real source-preservation regression

A new exact-content test failed before the fix: an approved JSX edit silently removed the original UTF8 BOM. Default TextDecoder behavior stripped the BOM in both proposal source-version preparation and writer validation. Changed both decoders to preserve BOM text (ignoreBOM:true), retaining the original bytes/CRLF outside the approved snippet. Actual failing output is verification/bom-before.log (encoding normalized from Windows UTF16 to UTF8 only); exit1 was observed and is not a pass. Code review also keyed the concurrent-write mutex by real canonical path so Windows case aliases share a lock; added a concurrency regression. Neither improvement executes source. Final reruns determine acceptance.

The3.2 whitespace gate rejected doubled CR characters introduced while normalizing the Windows redirected failure log. Kept the intermediate byte stream in verification/bom-before-original.zip, recorded hashes/encoding history, and normalized only display newlines/whitespace in the readable log. The gate was rerun without disabling source whitespace checks.

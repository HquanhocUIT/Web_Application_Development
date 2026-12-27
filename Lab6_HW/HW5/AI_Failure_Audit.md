# HW5 actual AI failure audit

Planning8371307 preceded implementation. Initial independent install failed ENOSPC on full driveD; it is not a successful dependency verification. Automatic approval review rejected recursive removal of the generated partial dependency directory (blocked by policy; no further reason). Reversible compression freed no useful space. Preserved the entire partial directory intact onC with native Move-Item after verifying both absolute paths; this reclaimed about38MB. Installed the independent owning manifests/lockfile onC and linked only HW5/node_modules to that store. No earlier homework was changed and no denial was bypassed by deleting through another tool. Current-host linkage/storage limits will be documented; a regular npm ci remains the normal setup when disk space is available.

Verified Node24.12.0/npm11.7.0; baseline typecheck, lint, build and33 tests passed, including modern SDK negotiation, actual Playwright, masked scanning, approval and15-step synthetic agent limits. This is fresh HW5 execution, not a reused HW2 report. Live provider/model use is not claimed.

## 3.1 observed test failure

First scoped proposal/approval run:6 passed,1 failed because test/hw5-apply.test.ts attempted an unprivileged Windows file symlink (EPERM). This did not demonstrate a writer escape or a passed link test. Replaced that fixture with a supported directory junction on Windows (directory symlink elsewhere) and added an ordinary hard-link rejection case; no OS security setting was changed and the case is not skipped. Original failure output is in the implementation transcript, not a reconstructed raw log. Rerun acceptance is recorded in the WBS.

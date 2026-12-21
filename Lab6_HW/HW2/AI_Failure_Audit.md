# HW2 AI failure audit

This is an incremental audit, not a final homework completion claim. Implementation and test failures will be recorded with actual evidence as they occur. Planning-only evidence is preserved in the WBS. No browser accessibility, Lighthouse, live provider or remaining-tool results are claimed for the scanner increment.

## Observed failures

- During SDK documentation revalidation, URLs ending in `.html` returned inaccessible-page errors. Root cause: stale documentation URL forms in planning links. Retried the official extensionless stdio/migration URLs and verified them; package install/typecheck and actual wire tests provide separate compatibility evidence. No application files were affected.

## Remaining verification

See the WBS execution ledger for each task's actual checks. Scanner detection is heuristic; future browser/agent/approval behavior remains unimplemented. No synthetic test outcome establishes that real secrets are absent from an authorized project.

- Initial setup selected older lint dependencies: `npm audit` reported seven moderate development-tool advisories through minimatch. Updating typescript-eslint removed them, but its new visitor-keys dependency then reported the system Node 22.12 was unsupported. Corrected the package runtime baseline to Node 24.12 and selected supported ESLint 10; reused only the existing ignored HW1 runtime executable, without changing HW1. Setup checks are rerun under that runtime before completion.

- Setup verification overlapped an older test process with a clean reinstall, causing temporary missing TypeScript library/type errors. Root cause: failing to await the previous command before replacing node_modules. No application defect was inferred. Waited for both processes, then completed the clean install and sequential typecheck/lint/build/test successfully (2/2 tests). Subsequent dependency mutations and checks are kept sequential.

- WBS 2.1: ESLint rejected control-character regexes in `src/domain/report.ts` and `src/infrastructure/files.ts`. Replaced regex control checks with a shared character-code predicate, retaining rejection behavior. Typecheck, lint, build and all 5 tests then passed.

- WBS 2.2: used an obsolete `context.signal` property; strict SDK types rejected it. Inspected installed declarations and corrected to `context.mcpReq.signal`. A client test also assumed the SDK transport stderr stream was immediately observable; protocol connection passed but its duplicate stderr assertion saw an empty capture. Retained deterministic raw-process stdout/stderr assertions and kept the client test focused on modern negotiation. Final typecheck/lint/build and 8/8 tests passed.

- WBS 3.1: a redundant slash escape in the Bearer regex failed ESLint. Removed the escape without changing matches. Final typecheck/lint/build and 12/12 tests passed, including masked synthetic detection.

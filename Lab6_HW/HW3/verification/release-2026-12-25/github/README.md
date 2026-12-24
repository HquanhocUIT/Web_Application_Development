# Actual hosted CI verification

Repository: HquanhocUIT/Web_Application_Development. [Focused draft PR #1](https://github.com/HquanhocUIT/Web_Application_Development/pull/1) contains only HW3, the shared governing rules and the requested `ci.yml`. Its history cherry-picks the HW3 task commits instead of publishing the 60 unrelated/unpushed local commits. Existing workflows are preserved. No merge or branch-protection change was made.

| Actual event/source | Result | Hosted run |
| --- | --- | --- |
| Initial push, `12932f435bddaa50d6db30438c0a96c3c36ae750` | Success | [51637989514](https://github.com/HquanhocUIT/Web_Application_Development/actions/runs/51637989514) |
| Initial PR, same source | Success | [51637989568](https://github.com/HquanhocUIT/Web_Application_Development/actions/runs/51637989568) |
| Documentation-only push, `cd854a0fb74ade2d1eace40b6c41f9d250e693ef` | Success, including Sentry browser checks | [51639953561](https://github.com/HquanhocUIT/Web_Application_Development/actions/runs/51639953561) |
| Documentation-only PR, same source | Success, including Sentry browser checks | [51639967403](https://github.com/HquanhocUIT/Web_Application_Development/actions/runs/51639967403) |
| Isolated negative control, `9808dd5aa4e8a3a190182187762ce865ad77f2d9` | Expected failure: exactly one deliberately wrong empty-history streak assertion (999 instead of 0) | [51639943442](https://github.com/HquanhocUIT/Web_Application_Development/actions/runs/51639943442) |
| Isolated control restored by revert, `ed3915e43cd06dcaa8fb2f3cfc57c7e4f420229c` | Success | [51640262577](https://github.com/HquanhocUIT/Web_Application_Development/actions/runs/51640262577) |

Raw `*-jobs.json` preserve real step names/statuses/times, proving no-emit typecheck, lint, unit regressions, production build, browser install, UI/accessibility E2E and native SDK checks actually ran. The negative run continued the later gates after its failed assertion, while the job remained failed. Its artifact was downloaded from GitHub (without forwarding GitHub Authorization to artifact storage); `negative-unit.json` has one failed test. No failing assertion appears in the delivery branch.

Some superseded intermediate runs were cancelled by the declared concurrency policy; they are not called passes. `source-comparison.json` records the checked application/test/script/package/workflow source scopes matching the local implementation at this checkpoint; later changes require fresh CI results. This is actual GitHub evidence, not a local Actions emulator or an inferred badge.

Fork safety was reviewed in YAML/typed regression: normal `pull_request`, no path/branch filters, contents:read, no persistent checkout credentials, no secrets or privileged deployment in PR code. A separate external-fork PR was not created/tested. Branch protection should require `HW3 required checks`; it was not changed automatically.


## Optimized source CI

Actual final runtime source189d988ba2279a8fe34c82f96a625fcb4664beb8 passed push51646128689 and PR51646134539. [Native GitHub receipts/downloaded test artifact and exact release source comparison](../deployment/README.md) are separate from earlier runs. Production source was promoted only after both were successful. Subsequent documentation-only review commits retain the runtime and remain subject to the same workflow.

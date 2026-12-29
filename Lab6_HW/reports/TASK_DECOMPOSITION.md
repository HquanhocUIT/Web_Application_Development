# Full Lab6_HW publication WBS - 2026-12-30

Authorization: user asked to push the complete HW1-HW6 deliverable. Preserve all104 original local task commits and unrelated dirty Lab2/Lab3 files. Publication uses a separate C-drive Git repository with read-only object alternates because D is full. Do not rewrite history, force-push, commit dependencies/caches or expose secrets.

## P1 Review complete source/history and publication boundary
- Dependencies:none.
- Acceptance: remote main is an ancestor of the original source; all104 unpublished commits affect only Lab6_HW, root AGENTS.md and the directly required ci.yml. Review every newly reachable blob and bounded archives for private credentials, forbidden env/key files and oversized assets. Preserve actual evidence and distinguish synthetic fixtures.
- Verification: Git scope/ancestry/object inventory, known-secret-pattern review, archive checks and current remote-head equality.
- Status: Done. Original104 commits reviewed; only authorized paths,1689 blobs/133074338 bytes,2066 text payloads and579 archive entries inspected; no known-pattern candidates or forbidden names. Largest original blob2839354 bytes. This bounded scan is not a universal security certification.

## P2 Publish latest Word and complete evidence package
- Dependencies:P1.
- Acceptance: all six independent packages/docs remain byte-identical; add original/clean Word versions, raw42-image/six-report ZIP and manifests under reports. Default document is the requested clean version. No fake cloud/CI results.
- Verification: DOCX/ZIP integrity,42 unchanged images and six real Lighthouse report records; staged paths, size/hash review and original source-tree equality.
- Status: Done. Both42-image Word packages and42-image/six-report ZIP validated; hashes/manifests linked. All six original homework subtree IDs and root CI/guidance remain unchanged.

## P3 Fast-forward GitHub main and verify delivery
- Dependencies:P2.
- Acceptance: push the complete commit history and deliverables to origin main; verify remote SHA, all six folders and report blobs. Observe real CI if available; a pending/failed/unexecuted check is not a passing check.
- Verification: non-force Git push, ls-remote/public GitHub API and exact remote blob hashes; preserve receipt and unrelated worktree state.
- Status: Done. Complete107-commit fast-forward pushed and ls-remote/GitHub tree verified. All six homework subtree IDs and required files match source; report blobs match; clean Word downloaded from GitHub matches SHA256 and contains42 images. CI observed separately in publication-receipt.json; not fabricated as passed.

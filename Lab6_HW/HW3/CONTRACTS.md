# Football and data contract

Implementation baseline: 2026-12-25. Slide 32 remains unavailable (see WBS inspection). The supplied assignment and project rules govern this implementation.

- **Identity:** Man Dan FC is fictional until an explicit authorized real-club mapping is provided. Demo league: six fictional clubs in the 2026/27 Harbour League. No real result, quotation or live connection is implied.
- **Ordering:** Each match has a stable ID, competition, season, UTC kickoff, authoritative played sequence and monotonically increasing revision. Full snapshots replace prior state; removed matches disappear. Equal revision conflicts and ambiguous final sequence are errors, not arbitrary tie-breaks. Higher match revisions win within a snapshot.
- **Streak:** Select only the tracked team/competition/season. Count consecutive final losses newest first; a final win or draw stops the run. Scheduled, postponed, in-progress, abandoned and void matches are excluded. Awarded results must be normalized by the operator to final only after the official league decision; replayed games have distinct IDs. Scores use the official league result, not penalty shootouts. A new season starts fresh. Incomplete history with no observed reset is a lower bound; no results with incomplete history is unknown. Complete empty history is zero. Invalid data is not zero.
- **Standings:** Use official positions, never guess football tie-breaks from points. A complete N-team table has unique clubs and exactly positions 1 through N. Second-from-bottom is N-1 for N >=2; a one-team/partial table has no established second-bottom. Track the actual club rank even when it is elsewhere. Position delta = previous rank minus current rank; positive is improvement. Compare the same competition/season/club membership against an earlier snapshot explicitly labeled by the provider (prefer previous completed round). No reference means unavailable, not zero. Preserve each table's own timestamp.
- **Stories:** Read-only original fictional text reactions, bound to final selected-team matches. No user accounts, posting, uploads, third-party fan quotes or remote images. React text rendering provides escaping. Stable `_id` keys, native dialog and keyboard/focus behavior adapt HW1 Stories. A correction removing final eligibility removes its Stories.
- **Modes:** Demo is the safe default and remains conspicuously labeled at all times. Its results and source timestamp are fixed fictional fixtures, not rewritten as fresh real matches. Manual refresh re-fetches the same scenario; no random automatic results. Live mode requires an operator-managed same-origin `/api/football` endpoint returning the canonical schema. Never switch a failed live feed to demo automatically. No arbitrary URL or provider token is accepted by the browser. A provider needing secrets must sit behind that endpoint on a trusted server; this frontend ships no proxy for arbitrary upstream URLs.
- **Refresh:** One request at a time, 30-second polling, 10-second request timeout; back off up to 5 minutes after failures with jitter and honor bounded Retry-After. Suspend automatic polling while hidden/offline, abort on teardown and resume on return. Manual retry remains available. Freshness is based on source `asOf`, not the time a cached response was fetched; stale after 2 minutes. Snapshot version/time must not regress. The nominal successful visible-tab update latency is one polling interval plus request time, not a verified upstream SLA.
- **Input boundaries:** Zod validates configuration, snapshots and controls. Canonical payloads are bounded, versioned and typed; HTTPS production is the deployment requirement. Live same-origin read-only API must enforce its own provider authorization/rate limits and provenance. Frontend environment values are public; no provider key/token belongs in VITE variables. Source labels are text, never raw HTML or executable URLs.

## Topology and unresolved external acceptance

React presentation -> injected polling use case -> football provider port -> demo fixture or same-origin HTTP adapter. Pure domain normalization/streak/standings has no React, fetch or clock dependencies. The endpoint receives no client secret and accepts no browser-controlled upstream address. The JSON contract is exported from `src/domain/contracts.ts` once task 2.1 is implemented.

No HW3 endpoint, club/league mapping, credentials or live evidence was present in HW3 at setup. The user was asked for the mapping/setup location; fixture work does not wait for a real provider. A real feed, actual deployed URL, Sentry ingestion and matchday spike evidence remain separate acceptance gates. No external provider is queried as if it represented this fictional team. [football-data.org documentation](https://www.football-data.org/documentation/quickstart) was inspected as an example requiring an explicit provider contract, not adopted or verified as HW3's source.

## Reuse and runtime

Adapt HW1 createRoot/StrictMode and strict compiler settings, Stories controls/dialog/focus restoration, and revision/dedup/abort cleanup concepts from `client/social/sync.ts`. Adapt earlier pure leaderboard testing patterns; preserve official football positions rather than copying PUBG ranking. Copy into HW3 only. System Node 22.12.0/npm 10.9.0 were initially available; task 1.2 selects Node >=24.12/npm 11.7+ for supported current lint dependencies, using an isolated portable runtime without changing the system installation. React 19 createRoot and Vite baseline were checked against their [React](https://react.dev/reference/react-dom/client/createRoot) and [Vite](https://vite.dev/guide/) primary docs.

## Contract review examples (documentation check)

| Selected-season final results, oldest first | Expected current loss run |
| --- | --- |
| W, L, L | 2 exact |
| L, D | 0 exact |
| L, postponed, L | 2 when history complete |
| Previous-season L; new season empty | 0 when new-season history complete |
| Duplicate final match ID, same revision/content | One result |
| Same ID with later correction from loss to draw | Recompute to 0 |
| Two losses and history incomplete | At least 2 |
| No results and history incomplete | Unknown |

For N=6, position 5 is second-from-bottom; position 6 is last. Prior position 6 -> current 5 means +1 improvement. Missing reference never means unchanged. These are reviewed examples for future tests, not executed runtime tests.

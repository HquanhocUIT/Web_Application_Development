# Acceptance review — 17 December 2026

This is the current review against `hw1/TASK_DECOMPOSITION.md`; it supersedes older service/Lighthouse limitations recorded there on 6 December.

| Homework / task | Result | Evidence |
| --- | --- | --- |
| HW1 Task 1: React/Vite reels and telemetry | Complete | Production build; UI and responsive screenshots |
| HW1 Task 2: playback, filtering, abort cleanup | Complete; fixed telemetry/Endorse selection and mobile dashboard clipping | Browser suite 5/5, browser-checks.json, mobile evidence screenshot |
| HW1 Task 3: Express/MongoDB endorsements | Complete | Real Replica Set, 12 concurrent requests -> 1 success / 11 conflicts / 1 signature / counter 1 |
| HW1 Task 4: browser, accessibility and Lighthouse | Complete | Unit/API 9/9; axe 0 violations desktop/mobile; desktop 100/100/100/100 |
| HW2 Task 1: dashboard and editable appeal copilot | Complete | Prompt, consent, draft screenshots |
| HW2 Task 2: 3 WebMCP tools/lifecycle | Complete for the implemented Chrome API | Native Chrome tool discovery/read/write checks; unit registration/AbortSignal checks |
| HW2 Task 3: consent/security/discovery | Complete; fixed modal keyboard focus | Native injection rejection and decline/accept checks; llms.txt, robots.txt; focus trap/restore browser assertions |
| HW2 Task 4: tests, accessibility, Lighthouse | Complete | 9/9 tests; typecheck/build; axe 0 violations; desktop 100/100/100/100 |
| HW3 Task 1: two rooms and adaptive drawer | Complete; fixed long-history overflow | Two room UI, responsive checks, bounded message list and latest-message scrolling |
| HW3 Task 2: MongoDB/Pusher realtime | Verified with live services | 22 messages / 1 authorized socket; second-tab delivery without reload; two-room isolation; logout cleanup |
| HW3 Task 3: Firebase Authentication/security | Verified with real Google login | School Google OAuth, Firebase Admin token verification, actual successful reads/writes; 5/5 auth/API tests |
| HW3 Task 4: testing, Lighthouse, deployment and audit | Partially complete | Desktop 100/100/100/100; axe 0 violations; frontend deployed and HTTP 200 verified. Public backend/persistent production database still required. |

The live HW3 checks were performed at localhost with actual Firebase/Pusher services and an actual MongoDB Replica Set. The 22-message single-socket observation is a bounded phase before reloading/opening a second tab; subsequent authorizations in the complete server log are expected for those later actions.

See `AI_FAILURE_AUDIT.md`, `evidence/hw3-live-checks.json`, `evidence/hw3-live-server.json`, `evidence/hw2-native-webmcp.json`, `evidence/browser-checks.json`, `evidence/unit-build-checks.txt`, and the Lighthouse HTML/JSON files. Reports contain actual screenshots and clearly identify the remaining deployment scope.

# HW3 — Common Room

Two separate rooms: Community Appeal Hub and Hẹn Hò Nhưng Không Yêu. React/Vite frontend; Express/Mongoose API; Firebase Modular Google sign-in; Firebase Admin token verification; MongoDB insert Change Streams -> private Pusher Channels.

| Human interface | Authenticated API / realtime contract |
| --- | --- |
| Select either room, read history, explicitly send a message | GET/POST `/api/rooms/:slug/messages`; verified Bearer ID token required; sender identity comes from Firebase claims |
| Google sign-in/sign-out, visible loading/error state | Missing/invalid token -> 401; invalid client identity fields rejected |
| Adaptive drawer, container breakpoint 600px | Shared Pusher client; room-scoped subscribe/unsubscribe and listener cleanup |
| Bounded scrollable message view and latest-message scrolling | MongoDB persists before Change Stream publishes; ID deduplication prevents duplicate bubbles |

## Local run

Copy `.env.example` to ignored `.env` and supply Firebase/Pusher settings and a persistent MongoDB Replica Set/Atlas URI. Google provider must be enabled and the frontend domain authorized. `VITE_API_BASE_URL` is empty when frontend and backend share an origin.

Run `npm run build`, then `npm run start:server`. Express now serves `dist` along with its APIs. For the reviewed audit setup using the cached local MongoDB binary, run `node tools/serve-hw3-live.mjs` from the parent `Lab5_HW` directory, then open **http://localhost:4303/**. The helper reads this app's ignored `.env` and creates a real temporary Replica Set; it is not a permanent production database.

The workspace's local Firebase/Pusher configuration was completed with the user's School Google session on 17 December 2026. No private service-account key/custom authentication token was generated. `verifyIdToken` uses the explicit Firebase project ID and Google's public certificate verification for this flow.

## Actual verification

Google OAuth completed; protected history and sends succeeded. One browser sent 22 messages while one authorized Pusher socket ID was reused. Another tab received message 23 once without reload; message 24 stayed isolated in the second room. Logout synchronized between tabs and the Pusher API returned no occupied channels. See `../evidence/hw3-live-checks.json` and `hw3-live-server.json`.

Auth/API suite: 5/5. Build passes. Responsive widths 320/390/768/1440; axe zero WCAG AA violations at mobile/desktop. Lighthouse desktop: Performance 100, Accessibility 100, Best Practices 100, SEO 100. Reports are actual local production measurements.

## Deployment status

Frontend: https://lab5-hw3-common-room.web.app/ — deployed on Firebase Hosting Spark and verified HTTP 200/rendered UI.

Backend: **local only**. Public Express hosting and a persistent production MongoDB Replica Set/Atlas database are still required. The frontend URL is not evidence of full-stack production chat availability. When the backend is deployed, set its allowed `CLIENT_ORIGINS` and rebuild the frontend with its HTTPS `VITE_API_BASE_URL`.

Repository: https://github.com/HquanhocUIT/Web_Application_Development.

See [current task review](../TASK_REVIEW.md), [observed fixes](../AI_FAILURE_AUDIT.md), and [Word report](../reports/HW3_Bao_cao_kiem_thu.docx).

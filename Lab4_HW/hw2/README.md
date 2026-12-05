# HW2 — Interactive Card Swipe Deck

## Requirements

- Node.js 22 or newer
- MongoDB running locally, or a MongoDB URI

## Run locally

```bash
npm install
```

Copy `.env.example` to `.env` and set `MONGODB_URI` if your MongoDB URI differs from the local default. Start MongoDB, then seed the sample profiles:

```bash
npm run seed
```

Run the API and Vite in separate terminals:

```bash
npm run server
```

```bash
npm run dev
```

The Vite development server proxies `/api` requests to the Express API on port 3000. To build and serve the production app in CMD or PowerShell, run:

```powershell
npm run build
npm run server:production
```

Keep that terminal running and open `http://localhost:3000`. The server logs the MongoDB connection step, then reports `listening` only after the HTTP port opens successfully. If startup fails, read the `Unable to start HW2 API` message. Use a second terminal for diagnostic commands such as `curl.exe -i http://127.0.0.1:3000/`.

Sample portraits are served from `public/images` as local WebP files, including responsive 480px and 720px variants. The production build compresses responses and inlines the small stylesheet.

## API

- `GET /api/profiles` returns the ordered profile deck.
- `POST /api/swipe` records `{ "profileId": "maya", "action": "LIKE" }`.
- `GET /api/swipe/history` restores decisions after a refresh.
- `DELETE /api/swipe/history/last` removes the newest decision for undo.

Run the API and swipe logic checks with `npm test`.

The frontend restores its deck and score from the API. The database stores profile records and the swipe history; score remains derived in the client from that history.

## Task 4 verification

- `npm test` passes all 7 swipe logic, API route, and Mongoose validation checks.
- A temporary standalone MongoDB 8.2.6 integration run verified profile reads, swipe writes, history after reconnecting Mongoose, and persisted undo. No temporary database dependency or test data is committed.
- Lighthouse CLI 12.8.2 on the Express production server measured mobile Performance 99, Accessibility 100, Best Practices 100, SEO 100; desktop measured 100 in all four categories. Mobile Performance remains one point below the 100 target. See `AI_FAILURE_AUDIT.md` for the exact run metrics and observed fixes.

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

The Vite development server proxies `/api` requests to the Express API on port 3000. Create a production build with `npm run build`. To serve it with Express, set `NODE_ENV=production` and run `npm run server` after building.

## API

- `GET /api/profiles` returns the ordered profile deck.
- `POST /api/swipe` records `{ "profileId": "maya", "action": "LIKE" }`.
- `GET /api/swipe/history` restores decisions after a refresh.
- `DELETE /api/swipe/history/last` removes the newest decision for undo.

Run the API and swipe logic checks with `npm test`.

The frontend restores its deck and score from the API. The database stores profile records and the swipe history; score remains derived in the client from that history.

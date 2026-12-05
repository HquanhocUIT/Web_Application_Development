# HW3 — FairPlay Appeal Tribunal

Illustrative React + Vite tribunal interface with an Express and Mongoose 8 API. The Himass and TanVuu dossier content is fictional sample data, not a statement about real people or events.

## Setup

From this directory, install dependencies and create a local environment file:

```powershell
npm install
Copy-Item .env.example .env
```

Edit `.env` and set `MONGODB_URI` to a MongoDB server you can access. For MongoDB Atlas, allow your current IP in the Atlas network access settings and use a database user in the URI. Keep `.env` private; it is ignored by Git. `MONGODB_DB_NAME=lab4_hw3` keeps this homework in its own database even when reusing the HW2 cluster. Local MongoDB can use the example URI if its service is running.

## Development

Run the API and Vite frontend in separate terminals:

```powershell
npm run server
```

```powershell
npm run dev
```

Open the Vite URL printed in the second terminal (normally `http://localhost:5173`). The API listens on port 3001; Vite proxies `/api` requests to it. Open a dossier directly at `/dossier/Himass` or `/dossier/TanVuu`.

## Production

```powershell
npm test
npm run build
npm run server:production
```

The production server serves both the built frontend and `/api` on port 3001. Visit `http://localhost:3001/`. The database must connect before the server starts.

For a Lighthouse audit, build first and measure the production URL (for example, `http://localhost:3001/dossier/Himass`). The Vite development URL on port 5173 includes development transforms and HMR, so its Performance score is not representative of the production build.

## Checks

- `npm test` checks API validation and error paths, Mongoose schema validation, and the SLA calculation from an absolute deadline.
- `npm run build` creates the production frontend in `dist/`.
- The SLA display recalculates against `Date.now()`; on returning to a visible tab it asks the API for the saved deadline again.
- Task 4 verification status and environment limitations are recorded in `AI_FAILURE_AUDIT.md` and `../TASK_DECOMPOSITION.md`.

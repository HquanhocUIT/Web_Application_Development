# Lab 5 — Exercise 1

Exercise 1 is split into two independent applications:

- `frontend/`: React and Vite client.
- `backend/`: Express 5 API with a Mongoose 8 MongoDB connection.

## Requirements

- Node.js 22.12 or newer.
- MongoDB running locally or a MongoDB connection string.

## Start the backend

```sh
cd backend
npm install
cp .env.example .env
npm run dev
```

On PowerShell, use `Copy-Item .env.example .env` instead of `cp` if needed. The server listens on port 3000 by default and exposes `GET /api/health` after connecting to MongoDB.

For an existing collection that still stores `likes`, migrate once before starting the API:

```sh
npm run migrate:endorsements
```

To add the sample reels (safe to run again; existing records are kept), use:

```sh
npm run seed
```

The API returns reels at `GET /api/v2/reels`. `PATCH /api/v2/reels/:id/endorse` atomically increases its numeric `endorsements` field.

## Start the frontend

```sh
cd frontend
npm install
npm run dev
```

Vite serves the client on port 5173 and proxies `/api` requests to the backend on port 3000.

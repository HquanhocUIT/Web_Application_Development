# Lab 5 — Exercise 2: Realtime Rooms

React/Vite provides the chat interface. Firebase Authentication identifies users, Express 5 verifies Firebase ID tokens, MongoDB stores room membership and messages, and Pusher delivers MongoDB insert events to authorized private room channels.

## Requirements

- Node.js 22.12 or newer
- MongoDB configured as a replica set (Change Streams are unavailable on a standalone server)
- Firebase project with Email/Password sign-in enabled
- Firebase Admin service account and Pusher Channels app credentials

## Configure

1. Copy `backend/.env.example` to `backend/.env` and `frontend/.env.example` to `frontend/.env`.
2. Set the MongoDB replica-set connection string, Firebase project ID, Pusher credentials, and Firebase web app settings in those files. Put the Firebase Admin service account JSON at `backend/firebase-service-account.json` (ignored by Git), or point `GOOGLE_APPLICATION_CREDENTIALS` at its local path.
3. Set `ROOM_MEMBERS_JSON` to a JSON object mapping each room ID to its name and authorized Firebase UIDs. Example:

   ```env
   ROOM_MEMBERS_JSON={"general":{"name":"General","members":[{"uid":"firebase-user-uid","role":"member"}]}}
   ```

   Supported roles are `member`, `moderator`, and `admin`. Room membership is managed by this trusted backend configuration; clients cannot join rooms by submitting their own UID or role.

## Install and run

In separate terminals, from `Ex2/backend` and `Ex2/frontend`:

```sh
npm install
```

Synchronize configured rooms, then start the backend:

```sh
# From Ex2/backend
npm run rooms:sync
npm run dev
```

Start the Vite client in another terminal:

```sh
# From Ex2/frontend
npm run dev
```

Vite proxies `/api` requests to `http://127.0.0.1:3000`. The authenticated API exposes `GET /api/v1/rooms`, room message history and posting routes under `/api/v1/rooms/:roomId/messages`, and `POST /api/v1/pusher/auth` for membership-checked private-channel authorization. The backend broadcasts only MongoDB insert events; the client merges history, REST responses, and realtime events by MongoDB `_id`.

## Checks

Run `npm test`, `npm run lint`, and `npm run build` in each app directory. Firebase login, actual Pusher delivery, and MongoDB Change Streams require the local credentials and replica-set configuration above; unit tests do not substitute for those live services.

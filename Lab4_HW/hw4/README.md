# HW4 — Situationship Analyzer

A Vietnamese relationship state-machine demo built with React, Vite, JSX, and React Router v7. The relationship, effort, and message scenarios are illustrative; the message form does not send data to a server.

## Run locally

From this folder:

```sh
npm install
npm run dev
```

Open the local URL printed by Vite.

## Checks and production preview

```sh
npm test
npm run build
npm run preview
```

`npm test` checks the state-machine transitions, immutable effort log and derived totals, timeout handling, and abort behavior. The production build inlines the local stylesheet and emits the app bundle under `dist/`.

To measure Lighthouse, run the production preview and use its printed URL:

```sh
npx lighthouse http://127.0.0.1:4173/ --output html --output-path=./lighthouse-mobile.html
npx lighthouse http://127.0.0.1:4173/ --preset=desktop --output html --output-path=./lighthouse-desktop.html
```

Do not treat development-server scores as production results. The measured status and any environment limits are recorded in `AI_FAILURE_AUDIT.md`.

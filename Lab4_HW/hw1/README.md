# HW1 Photo Gallery

A responsive photo gallery built with React, Vite, JSX, and React Router v7. Category filters and the native dialog lightbox are reflected in the URL, so gallery views can be refreshed and shared.

## Run locally

From this folder, install dependencies and start the development server:

```sh
npm install
npm run dev
```

Open the local URL printed by Vite.

## Build and preview

```sh
npm run build
npm run preview
```

## Deep links

- `/?category=nature` opens the Nature filter.
- `/?category=nature&photoId=morning-on-the-lake` opens a photo in the lightbox.

The gallery falls back safely for unknown query values. Photos are stored locally in `public/images`; below-the-fold cards use lazy loading.

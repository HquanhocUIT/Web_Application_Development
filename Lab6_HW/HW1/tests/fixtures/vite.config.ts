import { resolve } from 'node:path'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  root: resolve('tests/fixtures/browser'), plugins: [react()],
  publicDir: resolve('public'),
  build: { outDir: resolve('.cache/browser-client'), emptyOutDir: true },
  define: {
    'import.meta.env.VITE_MEDIA_UPLOAD_ORIGINS': JSON.stringify('https://127.0.0.1:4175'),
    'import.meta.env.VITE_API_BASE_URL': JSON.stringify(''),
  },
})

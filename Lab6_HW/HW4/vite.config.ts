import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
export default defineConfig(({ mode }) => {
  for (const key of Object.keys(loadEnv(mode, process.cwd(), 'VITE_'))) {
    if (/(SECRET|PASSWORD|PRIVATE|TOKEN|CREDENTIAL)/i.test(key)) throw new Error('Private credentials must not use the public VITE_ prefix.')
  }
  return { plugins: [react()], build: { outDir: 'web-dist' }, server: { host: '127.0.0.1', proxy: { '/sign-cloudinary': 'http://127.0.0.1:3004' } } }
})

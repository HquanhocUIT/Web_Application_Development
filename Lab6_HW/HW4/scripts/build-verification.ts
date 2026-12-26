import { spawnSync } from 'node:child_process'
const result = spawnSync(process.execPath, ['node_modules/vite/bin/vite.js', 'build', '--outDir', 'verification-dist'], {
  stdio: 'inherit', windowsHide: true, env: { ...process.env, VITE_FIREBASE_API_KEY: 'synthetic-public-key', VITE_FIREBASE_AUTH_DOMAIN: 'fixture.invalid', VITE_FIREBASE_PROJECT_ID: 'fixture-project' },
})
if (result.status !== 0) throw new Error('Verification build failed.')

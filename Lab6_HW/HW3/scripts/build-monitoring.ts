import { spawnSync, execFileSync } from 'node:child_process'

// A real SDK, synthetic public DSN and local HTTP collector. Never sends externally.
const result = spawnSync(process.execPath, ['node_modules/vite/bin/vite.js', 'build', '--outDir', 'dist-monitoring'], {
  stdio: 'inherit', windowsHide: true,
  env: { ...process.env, VITE_DATA_MODE: 'demo', VITE_SENTRY_DSN: 'https://public@telemetry.invalid/1',
    VITE_SENTRY_TUNNEL: '/monitoring/envelope', VITE_SENTRY_ENVIRONMENT: 'verification',
    VITE_SENTRY_TRACES_SAMPLE_RATE: '1', VITE_RELEASE: process.env.GITHUB_SHA ?? execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim() },
})
if (result.status !== 0) process.exit(result.status ?? 1)

const headers = spawnSync(process.execPath, ['--import', 'tsx', 'scripts/secure-headers.ts', 'dist-monitoring'], { stdio: 'inherit', windowsHide: true, env: { ...process.env, VITE_SENTRY_DSN: 'https://public@telemetry.invalid/1', VITE_SENTRY_TUNNEL: '/monitoring/envelope' } })
if (headers.status !== 0) process.exit(headers.status ?? 1)

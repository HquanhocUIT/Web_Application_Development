import { defineConfig } from '@playwright/test'

export default defineConfig({
  testDir: './tests/monitoring', workers: 1, timeout: 45_000,
  outputDir: 'artifacts/monitoring',
  reporter: [['list'], ['json', { outputFile: 'artifacts/monitoring-results.json' }]],
  use: { baseURL: 'http://127.0.0.1:4185', headless: true, trace: 'retain-on-failure' },
  webServer: { command: 'node --import tsx tests/support/serve-monitoring.ts', url: 'http://127.0.0.1:4185', reuseExistingServer: false },
})

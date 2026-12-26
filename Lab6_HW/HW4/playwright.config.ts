import { defineConfig } from '@playwright/test'
export default defineConfig({
  testDir: './tests/browser', workers: 1, timeout: 30_000,
  reporter: [['list'], ['json', { outputFile: 'test-results/results.json' }]],
  use: { baseURL: 'http://127.0.0.1:4188', headless: true, trace: 'retain-on-failure' },
  webServer: { command: 'node --import tsx tests/fixtures/serve.ts', url: 'http://127.0.0.1:4188', reuseExistingServer: false },
})

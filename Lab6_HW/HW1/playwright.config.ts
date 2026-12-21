import { defineConfig } from '@playwright/test'

export default defineConfig({
  testDir: './tests/browser',
  workers: 1,
  timeout: 60_000,
  use: { baseURL: 'https://127.0.0.1:4174', ignoreHTTPSErrors: true, trace: 'retain-on-failure' },
  webServer: { command: 'node --import tsx tests/fixtures/serve-upload.ts', url: 'https://127.0.0.1:4174/__fixture/health', ignoreHTTPSErrors: true, reuseExistingServer: false, timeout: 120_000 },
})

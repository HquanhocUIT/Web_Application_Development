import { defineConfig } from '@playwright/test'

export default defineConfig({
  workers: 1, timeout: 45_000, outputDir: 'test-results/e2e',
  reporter: [['list'], ['json', { outputFile: 'test-results/results.json' }]],
  use: { headless: true, trace: 'retain-on-failure' },
  projects: [
    { name: 'ui', testDir: './tests/browser', use: { baseURL: 'http://127.0.0.1:4196' } },
    { name: 'observability', testDir: './tests/monitoring', use: { baseURL: 'http://127.0.0.1:4198', trace: 'off' } },
  ],
  webServer: [
    {
      command: process.env.HW6_BROWSER_MODE === 'dev' ? 'npm run dev -- --port 4196' : 'npm run preview -- --port 4196',
      url: 'http://127.0.0.1:4196', reuseExistingServer: false, timeout: 30_000,
    },
    { command: 'node --import tsx tests/support/serve-monitoring.ts', url: 'http://127.0.0.1:4198', reuseExistingServer: false, timeout: 30_000 },
  ],
})

import { defineConfig } from '@playwright/test'

export default defineConfig({
  testDir: './tests/browser',
  workers: 1,
  timeout: 30_000,
  reporter: [['list'], ['json', { outputFile: 'test-results/results.json' }]],
  use: { baseURL: 'http://127.0.0.1:4196', headless: true, trace: 'retain-on-failure' },
  webServer: {
    command: process.env.HW6_BROWSER_MODE === 'dev' ? 'npm run dev -- --port 4196' : 'npm run preview -- --port 4196',
    url: 'http://127.0.0.1:4196',
    reuseExistingServer: false,
    timeout: 30_000,
  },
})

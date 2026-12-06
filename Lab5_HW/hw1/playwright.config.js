import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './test/browser',
  reporter: 'list',
  outputDir: './test-results',
  use: {
    baseURL: process.env.PLAYWRIGHT_BASE_URL || 'http://127.0.0.1:4189',
    browserName: 'chromium',
    launchOptions: { channel: 'chrome' },
    viewport: { width: 1440, height: 900 },
    screenshot: 'off',
    trace: 'off',
    video: 'off',
  },
});

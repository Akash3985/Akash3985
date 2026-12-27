import { defineConfig } from '@playwright/test';
export default defineConfig({
  testDir: './tests',
  fullyParallel: false,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: 'http://127.0.0.1:4173',
    trace: 'retain-on-failure',
    launchOptions: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE
      ? { executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE } : {}
  },
  webServer: {
    command: 'node ../dev-portfolio-projects/src/server.js',
    url: 'http://127.0.0.1:4173/api/health',
    env: { PORT: '4173', HOST: '127.0.0.1' },
    reuseExistingServer: false,
    timeout: 15000
  }
});

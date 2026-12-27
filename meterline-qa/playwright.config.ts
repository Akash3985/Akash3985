import { defineConfig, devices } from '@playwright/test';
export default defineConfig({
  testDir: './tests',
  fullyParallel: false,
  workers: 1,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: 'http://127.0.0.1:4175',
    trace: 'retain-on-failure',
    launchOptions: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE
      ? { executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE } : {},
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: {
    command: 'pnpm --dir ../meterline-dev build && node ../meterline-dev/server/index.mjs',
    url: 'http://127.0.0.1:4175/api/health',
    env: { NODE_ENV: 'production', PORT: '4175', HOST: '127.0.0.1' },
    reuseExistingServer: false,
    timeout: 120000,
  },
});

import { defineConfig, devices } from '@playwright/test';
import { resolve } from 'node:path';
import { randomBytes } from 'node:crypto';
// Stejná dočasná hodnota se dědí do testovacích workerů i přípravy izolované DB.
process.env.E2E_ADMIN_PASSWORD ??= randomBytes(32).toString('hex');
export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: false,
  workers: 1,
  retries: 0,
  reporter: [['list'], ['html', { open: 'never' }]],
  timeout: 45000,
  use: {
    baseURL: 'http://127.0.0.1:3100',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 1050 } },
    },
  ],
  webServer: {
    command: 'pnpm test:prepare && pnpm exec next start --hostname 127.0.0.1 --port 3100',
    url: 'http://127.0.0.1:3100',
    reuseExistingServer: false,
    timeout: 120000,
    env: {
      E2E_ADMIN_PASSWORD: process.env.E2E_ADMIN_PASSWORD,
      DATABASE_URL: `file:${resolve('prisma/e2e.db')}`,
      APP_URL: 'http://127.0.0.1:3100',
      EMAIL_MODE: 'demo',
      COOKIE_SECURE: 'false',
      TRUST_PROXY: 'false',
    },
  },
});

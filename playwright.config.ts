import { defineConfig, devices } from '@playwright/test';

/**
 * B6 browser tests (real Chromium).
 *
 * Target: a local `next start -p 4001` of THIS build. Its /api/v1 rewrite
 * must point at the running stack (build with
 * BACKEND_INTERNAL_URL=http://127.0.0.1:4000), so the browser sees one
 * origin (localhost:4001): no CORS, cookies host-only for localhost,
 * double-submit CSRF unchanged. Backend CORS/CSRF are not relaxed.
 *
 * Accounts: dedicated QA users only (QA_PHONE_*), password from QA_PASSWORD
 * (kept outside the repo). Never admin, real users or QA ids 20–28.
 * Serial: the tests share those accounts.
 */
export default defineConfig({
  testDir: 'tests/e2e',
  fullyParallel: false,
  workers: 1,
  retries: 0,
  timeout: 60_000,
  reporter: [['list']],
  use: {
    baseURL: process.env.E2E_BASE_URL ?? 'http://localhost:4001',
    trace: 'off',
    ...devices['Desktop Chrome'],
  },
  webServer: process.env.E2E_BASE_URL
    ? undefined
    : {
        command: 'npx next start -p 4001',
        url: 'http://localhost:4001',
        reuseExistingServer: false,
        timeout: 120_000,
      },
});

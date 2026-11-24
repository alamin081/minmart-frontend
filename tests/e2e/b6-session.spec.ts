/**
 * ============================================================
 * B6 — browser-level session tests (Playwright, real Chromium)
 * ============================================================
 * Dedicated QA users only (QA_PHONE_A / QA_PHONE_B, QA_PASSWORD from env).
 */
import { test, expect, request as pwRequest, type BrowserContext, type Page } from '@playwright/test';

const PASSWORD = process.env.QA_PASSWORD ?? '';
const PHONE_A = process.env.QA_PHONE_A ?? '01990000920';
const PHONE_B = process.env.QA_PHONE_B ?? '01990000921';
const LEGACY_KEY = 'minmart-auth';

test.skip(!PASSWORD, 'QA_PASSWORD not set');

/** Make sure the QA account exists (signup is idempotent from our side: 409 = already there). */
async function ensureUser(baseURL: string, phone: string, name: string) {
  const api = await pwRequest.newContext({ baseURL });
  const res = await api.post('/api/v1/auth/signup', { data: { phone, password: PASSWORD, full_name: name } });
  expect([201, 409]).toContain(res.status());
  await api.dispose();
}

async function login(page: Page, phone: string) {
  await page.goto('/login');
  await page.getByPlaceholder('01XXXXXXXXX').fill(phone);
  await page.getByPlaceholder('Enter your password').fill(PASSWORD);
  await page.getByRole('button', { name: 'Sign In' }).click();
  await page.waitForURL((u) => !u.pathname.startsWith('/login'));
}

/** Every localStorage key and value, as one string. */
async function storageDump(page: Page): Promise<string> {
  return page.evaluate(() => JSON.stringify(Object.fromEntries(Object.entries(localStorage))));
}

async function expectNoTokensInStorage(page: Page) {
  const dump = await storageDump(page);
  expect(dump).not.toMatch(/token/i);
  expect(dump).not.toMatch(/eyJ[A-Za-z0-9_-]{10,}\./); // no JWT anywhere
}

async function cookie(ctx: BrowserContext, name: string) {
  return (await ctx.cookies()).find((c) => c.name === name);
}

test.beforeAll(async ({ baseURL }) => {
  await ensureUser(baseURL!, PHONE_A, 'QA B6 browser user A (safe to delete)');
  await ensureUser(baseURL!, PHONE_B, 'QA B6 browser user B (safe to delete)');
});

test('login: refresh token only in an HttpOnly cookie; no token in localStorage', async ({ page, context }) => {
  await login(page, PHONE_A);
  await expectNoTokensInStorage(page);

  const rt = await cookie(context, 'mm_rt');
  expect(rt, 'mm_rt cookie').toBeTruthy();
  expect(rt!.httpOnly).toBe(true);
  expect(rt!.path).toBe('/api/v1/auth');
  expect(rt!.sameSite).toBe('Lax');
  const csrf = await cookie(context, 'mm_csrf');
  expect(csrf!.httpOnly).toBe(false);
  expect(await page.evaluate(() => document.cookie)).not.toContain('mm_rt'); // invisible to JS
});

test('reload keeps the session (boot refresh), never bouncing to /login', async ({ page }) => {
  await login(page, PHONE_A);
  await page.goto('/profile');
  await expect(page.getByText('Profile Information')).toBeVisible();
  for (let i = 0; i < 2; i++) {
    await page.reload();
    await expect(page.getByText('Profile Information')).toBeVisible();
    expect(new URL(page.url()).pathname).toBe('/profile');
  }
  await expectNoTokensInStorage(page);
});

test('two tabs reloading at the same moment both stay signed in (Web Locks + grace window)', async ({ page, context }) => {
  await login(page, PHONE_A);
  await page.goto('/profile');
  const second = await context.newPage();
  await second.goto('/profile');
  await expect(second.getByText('Profile Information')).toBeVisible();

  const refreshes: number[] = [];
  context.on('response', (r) => {
    if (r.url().endsWith('/api/v1/auth/refresh')) refreshes.push(r.status());
  });
  await Promise.all([page.reload(), second.reload()]);
  for (const p of [page, second]) {
    await expect(p.getByText('Profile Information')).toBeVisible();
    expect(new URL(p.url()).pathname).toBe('/profile');
  }
  expect(refreshes.length).toBeGreaterThanOrEqual(1);
  expect(refreshes.every((s) => s === 200)).toBe(true);
});

test('logout in one tab signs out the other tab and revokes the server session', async ({ page, context }) => {
  await login(page, PHONE_A);
  await page.goto('/profile');
  const other = await context.newPage();
  await other.goto('/profile');
  await expect(other.getByText('Profile Information')).toBeVisible();

  await page.getByRole('button', { name: 'Logout' }).first().click();
  await other.waitForURL(/\/login/, { timeout: 10_000 });

  // Server side: the cookie no longer refreshes.
  const csrf = (await cookie(context, 'mm_csrf'))?.value ?? '';
  const res = await context.request.post('/api/v1/auth/refresh', { data: {}, headers: { 'X-CSRF-Token': csrf } });
  expect(res.status()).toBe(401);
});

test('pre-B6 session in localStorage (no cookie) is migrated to the cookie once, and the old key removed', async ({ browser, baseURL }) => {
  // A pre-B6 tab: tokens in localStorage, no cookie. Get a real refresh token the way the old client did.
  const api = await pwRequest.newContext({ baseURL });
  const body = await (await api.post('/api/v1/auth/login', { data: { phone: PHONE_B, password: PASSWORD } })).json();
  await api.dispose();
  const legacy = JSON.stringify({ state: { user: body.data.user, access_token: body.data.access_token, refresh_token: body.data.refresh_token, isAuthenticated: true }, version: 0 });

  const ctx = await browser.newContext({ baseURL });
  await ctx.addInitScript(([k, v]) => {
    if (!sessionStorage.getItem('seeded')) {
      localStorage.setItem(k, v);
      sessionStorage.setItem('seeded', '1');
    }
  }, [LEGACY_KEY, legacy]);
  const page = await ctx.newPage();
  expect(await cookie(ctx, 'mm_rt')).toBeUndefined();

  await page.goto('/profile');
  await expect(page.getByText('Profile Information')).toBeVisible();
  expect(await page.evaluate((k) => localStorage.getItem(k), LEGACY_KEY)).toBeNull();
  expect((await cookie(ctx, 'mm_rt'))?.httpOnly).toBe(true);
  await expectNoTokensInStorage(page);

  // And the session now survives a reload on the cookie alone.
  await page.reload();
  await expect(page.getByText('Profile Information')).toBeVisible();
  await ctx.close();
});

test('change password (own) keeps this device signed in; then restore it', async ({ page }) => {
  const temp = `${PASSWORD}x9`;
  await login(page, PHONE_B);
  for (const [current, next] of [[PASSWORD, temp], [temp, PASSWORD]]) {
    await page.goto('/change-password');
    await page.getByLabel('Current (or temporary) password').fill(current);
    await page.getByLabel('New password', { exact: true }).fill(next);
    await page.getByLabel('Confirm new password').fill(next);
    await page.getByRole('button', { name: 'Change password' }).click();
    await page.waitForURL((u) => !u.pathname.startsWith('/change-password'));
  }
  await page.goto('/profile');
  await expect(page.getByText('Profile Information')).toBeVisible();
  await expectNoTokensInStorage(page);
});

test('sign out of all devices: confirm → this device and another device are signed out', async ({ browser, baseURL }) => {
  const deviceA = await browser.newContext({ baseURL });
  const deviceB = await browser.newContext({ baseURL });
  const a = await deviceA.newPage();
  const b = await deviceB.newPage();
  await login(a, PHONE_A);
  await login(b, PHONE_A);
  await b.goto('/profile');
  await expect(b.getByText('Profile Information')).toBeVisible();

  await a.goto('/profile');
  await a.getByRole('button', { name: 'Sign out of all devices' }).click();
  await expect(a.getByRole('dialog')).toBeVisible();
  await a.getByRole('button', { name: 'Yes, sign out everywhere' }).click();
  await a.waitForURL(/\/login/);

  // The other device: its session is gone server-side → next load ends on /login.
  await b.reload();
  await b.waitForURL(/\/login/, { timeout: 15_000 });
  await deviceA.close();
  await deviceB.close();
});

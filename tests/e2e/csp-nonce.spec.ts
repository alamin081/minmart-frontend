/**
 * Nonce CSP — real-browser behaviour, independent of catalogue data.
 *
 * Run against a build whose server has CSP_NONCE_ENFORCE set; the mode is
 * read from the response, so the same spec checks both:
 *   enforce   — strict nonce policy enforced: pages hydrate and navigate
 *               with ZERO violations; an injected inline script is blocked.
 *   baseline  — 'unsafe-inline' enforced, strict policy Report-Only: no
 *               enforced violations, and the nonce policy reports nothing
 *               for the app's own scripts (it would be safe to enforce).
 *
 * Accounts: QA_PHONE_A / QA_PASSWORD (the throwaway user in an isolated run).
 */
import { expect, test, type Page } from '@playwright/test';

const PASSWORD = process.env.QA_PASSWORD ?? '';
const PHONE_A = process.env.QA_PHONE_A ?? '01990000920';
const PAGES = ['/', '/login', '/register', '/categories', '/collections', '/offers', '/cart', '/about', '/contact', '/no-such-page'];

type Violation = { directive: string; blocked: string; disposition: string };

async function watch(page: Page) {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.addInitScript(() => {
    (window as unknown as { __csp: unknown[] }).__csp = [];
    document.addEventListener('securitypolicyviolation', (e) => {
      (window as unknown as { __csp: unknown[] }).__csp.push({ directive: e.effectiveDirective, blocked: e.blockedURI, disposition: e.disposition });
    });
  });
  return errors;
}
const violations = (page: Page) => page.evaluate(() => (window as unknown as { __csp: Violation[] }).__csp ?? []);

/** 'enforce' when the strict policy is the enforced one on this server. */
async function mode(page: Page): Promise<'enforce' | 'baseline'> {
  const h = (await page.request.get('/login')).headers();
  return /script-src 'self' 'nonce-/.test(h['content-security-policy'] ?? '') ? 'enforce' : 'baseline';
}

test('pages load and hydrate with no CSP violation of the app\'s own scripts, in either mode', async ({ page }) => {
  const errors = await watch(page);
  const m = await mode(page);
  for (const p of PAGES) {
    await page.goto(p);
    await page.waitForLoadState('networkidle');
    // Hydrated: React has attached to the document (client router present).
    await expect.poll(() => page.evaluate(() => typeof (window as unknown as { next?: { router?: unknown } }).next?.router)).toBe('object');
    const v = await violations(page);
    // Baseline mode: the Report-Only nonce policy must also be silent now
    // that Next stamps the nonce on its scripts (B7b-1 saw it fire).
    expect([p, m, v]).toEqual([p, m, []]);
  }
  expect(errors).toEqual([]);
});

test('client-side navigation loads new chunks under strict-dynamic (no full reload, no violation)', async ({ page }) => {
  await watch(page);
  await page.goto('/about');
  await page.waitForLoadState('networkidle');
  await page.evaluate(() => ((window as unknown as { __marker: number }).__marker = 1));
  // Any visible internal link rendered by the client (header / footer).
  const link = page.locator('a[href^="/"]:not([href="/about"]):visible').first();
  await expect(link).toBeVisible();
  const href = (await link.getAttribute('href'))!;
  await link.click();
  await page.waitForURL((u) => u.pathname === new URL(href, 'http://x').pathname);
  await page.waitForLoadState('networkidle');
  expect(await page.evaluate(() => (window as unknown as { __marker?: number }).__marker)).toBe(1); // same document
  expect(await violations(page)).toEqual([]);
});

test('sign-in, then signed-in pages, with no violation', async ({ page }) => {
  test.skip(!PASSWORD, 'QA_PASSWORD not set');
  await watch(page);
  await page.goto('/login');
  await page.getByPlaceholder('01XXXXXXXXX').fill(PHONE_A);
  await page.getByPlaceholder('Enter your password').fill(PASSWORD);
  await page.getByRole('button', { name: 'Sign In' }).click();
  await page.waitForURL((u) => !u.pathname.startsWith('/login'), { timeout: 20_000 });
  for (const p of ['/profile', '/profile/orders', '/checkout']) {
    await page.goto(p);
    await page.waitForLoadState('networkidle');
  }
  expect(await violations(page)).toEqual([]);
});

test('an injected inline <script> without the nonce: blocked when enforced, reported when not', async ({ page }) => {
  await watch(page);
  const m = await mode(page);
  // Simulate a stored-XSS payload reaching the HTML: rewrite the document.
  await page.route('**/about', async (route) => {
    const res = await route.fetch();
    const html = (await res.text()).replace('</body>', '<script>window.__injected = 1</script></body>');
    await route.fulfill({ response: res, body: html });
  });
  await page.goto('/about');
  await page.waitForLoadState('networkidle');
  const ran = await page.evaluate(() => (window as unknown as { __injected?: number }).__injected === 1);
  const v = await violations(page);
  if (m === 'enforce') {
    expect(ran).toBe(false);
    expect(v).toContainEqual(expect.objectContaining({ directive: 'script-src-elem', blocked: 'inline', disposition: 'enforce' }));
  } else {
    expect(ran).toBe(true); // baseline allows inline scripts — the gap the nonce policy closes
    expect(v).toContainEqual(expect.objectContaining({ directive: 'script-src-elem', blocked: 'inline', disposition: 'report' }));
  }
});

test('every document response has a fresh nonce that matches all of its scripts', async ({ request }) => {
  const nonces = new Set<string>();
  for (let i = 0; i < 3; i++) {
    const res = await request.get('/');
    const h = res.headers();
    const policy = h['content-security-policy']?.includes('nonce-') ? h['content-security-policy'] : h['content-security-policy-report-only'];
    const nonce = policy.match(/'nonce-([^']+)'/)![1];
    nonces.add(nonce);
    const tags = (await res.text()).match(/<script[^>]*>/g) ?? [];
    expect(tags.length).toBeGreaterThan(0);
    expect(tags.filter((t) => !t.includes(`nonce="${nonce}"`))).toEqual([]);
  }
  expect(nonces.size).toBe(3);
});

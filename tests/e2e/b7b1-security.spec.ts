/**
 * B7b-1 browser checks (real Chromium, production build).
 *
 * - The enforced CSP and security headers are on real responses; the
 *   Report-Only CSP carries a fresh nonce; X-Powered-By is gone; static
 *   pages are still served prerendered.
 * - No ENFORCED CSP violation on storefront, account, checkout and
 *   dashboard routes; product images (S3 included) load.
 * - Product rich text renders with its formatting.
 * - A parallel-login 429 shows plain language, never LOGIN_RATE_LIMITED.
 *
 * Accounts: QA user A only (QA_PHONE_A / QA_PASSWORD). Product data is
 * never written; rich-text content is injected by intercepting the
 * display API response in the browser.
 */
import { expect, test, type Page } from '@playwright/test';

const PASSWORD = process.env.QA_PASSWORD ?? '';
const PHONE_A = process.env.QA_PHONE_A ?? '01990000920';
const PRODUCT_WITH_S3_IMAGES = 162;
const S3 = 'https://minmart.s3.ap-south-1.amazonaws.com';

type Violation = { directive: string; blocked: string; disposition: string };

/** Record every securitypolicyviolation event from the first script on. */
async function watchCsp(page: Page) {
  await page.addInitScript(() => {
    (window as unknown as { __csp: unknown[] }).__csp = [];
    document.addEventListener('securitypolicyviolation', (e) => {
      (window as unknown as { __csp: unknown[] }).__csp.push({ directive: e.effectiveDirective, blocked: e.blockedURI, disposition: e.disposition });
    });
  });
}
const violations = (page: Page) => page.evaluate(() => (window as unknown as { __csp: Violation[] }).__csp ?? []);
const enforced = async (page: Page) => (await violations(page)).filter((v) => v.disposition === 'enforce');
/** CSP_NONCE_ENFORCE on the server under test: the strict nonce policy is the enforced one. */
const nonceEnforced = async (page: Page) =>
  /script-src 'self' 'nonce-/.test((await page.request.get('/login')).headers()['content-security-policy'] ?? '');

async function login(page: Page) {
  await page.goto('/login');
  await page.getByPlaceholder('01XXXXXXXXX').fill(PHONE_A);
  await page.getByPlaceholder('Enter your password').fill(PASSWORD);
  await page.getByRole('button', { name: 'Sign In' }).click();
  await page.waitForURL((u) => !u.pathname.startsWith('/login'), { timeout: 20_000 });
}

test.describe('headers', () => {
  test('enforced CSP + security headers on pages; Report-Only with a fresh nonce; no X-Powered-By', async ({ page }) => {
    const r1 = (await page.goto('/'))!;
    const h = r1.headers();
    const strict = await nonceEnforced(page);
    expect(h['content-security-policy']).toMatch(strict ? /script-src 'self' 'nonce-[A-Za-z0-9+/]{22}==' 'strict-dynamic'/ : /script-src 'self' 'unsafe-inline'/);
    expect(h['content-security-policy']).toContain("frame-ancestors 'none'");
    expect(h['content-security-policy']).toContain("script-src-attr 'none'");
    expect(h['content-security-policy']).toContain("object-src 'none'");
    expect(h['content-security-policy']).toContain(`img-src 'self' data: blob: ${S3} https://*.tile.openstreetmap.org`);
    expect(h['content-security-policy']).not.toContain('unsafe-eval');
    expect(h['x-content-type-options']).toBe('nosniff');
    expect(h['x-frame-options']).toBe('DENY');
    expect(h['referrer-policy']).toBe('strict-origin-when-cross-origin');
    expect(h['permissions-policy']).toContain('geolocation=(self)');
    expect(h['x-powered-by']).toBeUndefined();

    // Fresh nonce per request — in the Report-Only policy, or in the enforced one once CSP_NONCE_ENFORCE is on.
    const key = strict ? 'content-security-policy' : 'content-security-policy-report-only';
    if (strict) expect(h['content-security-policy-report-only']).toBeUndefined();
    const ro1 = h[key];
    const ro2 = (await page.goto('/login'))!.headers()[key];
    expect(ro1).toMatch(/script-src 'self' 'nonce-[A-Za-z0-9+/]{22}==' 'strict-dynamic'/);
    expect(ro1).not.toBe(ro2);
  });

  // Nonce CSP (after B7b-2) changed the B7b-1 decision on purpose: a
  // per-request nonce cannot live in prerendered HTML, so documents now
  // render per request and are never cached; built assets stay immutable.
  test('documents render per request (nonce CSP); static assets stay immutable', async ({ request }) => {
    for (const p of ['/', '/login']) {
      const res = await request.get(p);
      expect(res.headers()['x-nextjs-prerender'], p).toBeUndefined();
      expect(res.headers()['cache-control'], p).toMatch(/no-store/);
      const asset = (await res.text()).match(/\/_next\/static\/[^"]+\.js/)![0];
      expect((await request.get(asset)).headers()['cache-control']).toBe('public, max-age=31536000, immutable');
    }
  });

  test('API responses keep the backend\'s own headers (no second CSP from the frontend)', async ({ request }) => {
    const res = await request.get('/api/v1/health');
    expect(res.status()).toBe(200);
    expect(res.headers()['content-security-policy-report-only']).toBeUndefined();
  });
});

test.describe('no enforced CSP violations', () => {
  test('storefront pages, product images (S3) load', async ({ page }) => {
    await watchCsp(page);
    for (const p of ['/', '/products', '/categories', '/login', '/signup', '/cart']) {
      await page.goto(p, { waitUntil: 'networkidle' });
      expect(await enforced(page), p).toEqual([]);
    }
    await page.goto(`/products/${PRODUCT_WITH_S3_IMAGES}`, { waitUntil: 'networkidle' });
    expect(await enforced(page)).toEqual([]);
    const imgs = await page.evaluate(() =>
      Array.from(document.images).map((i) => ({ src: i.currentSrc || i.src, ok: i.complete && i.naturalWidth > 0 })),
    );
    // Product photos are streamed from S3 by the backend (/api/v1/product-images/file/:id);
    // direct S3 and /_next/image URLs are covered too.
    const product = imgs.filter((i) => /\/product-images\/file\/|amazonaws\.com|\/_next\/image/.test(i.src));
    expect(product.length).toBeGreaterThan(0);
    expect(product.filter((i) => !i.ok)).toEqual([]);
  });

  test('signed-in pages: profile, orders, addresses (map), checkout; dashboard route', async ({ page }) => {
    test.skip(!PASSWORD, 'QA_PASSWORD not set');
    await watchCsp(page);
    await login(page);
    for (const p of ['/profile', '/profile/orders', '/profile/addresses', '/checkout', '/dashboard/admin']) {
      await page.goto(p, { waitUntil: 'networkidle' });
      expect(await enforced(page), p).toEqual([]);
    }
  });
});

test.describe('product rich text', () => {
  test('sanitized formatting renders (bold, lists, links with rel=noopener)', async ({ page }) => {
    await watchCsp(page);
    await page.route(`**/api/v1/product-display/product/${PRODUCT_WITH_S3_IMAGES}`, async (route) => {
      const res = await route.fetch();
      const body = await res.json();
      body.data.resolved_values.description =
        '<h3>Cooking</h3><p>Boil for <strong>15 minutes</strong>.</p><ul><li>Rinse</li><li>Soak</li></ul>' +
        '<p><a href="https://minmart.com/help" target="_blank" rel="noopener noreferrer nofollow">Help</a></p>';
      await route.fulfill({ response: res, json: body });
    });
    await page.goto(`/products/${PRODUCT_WITH_S3_IMAGES}`, { waitUntil: 'networkidle' });
    await expect(page.locator('strong', { hasText: '15 minutes' })).toBeVisible();
    await expect(page.locator('li', { hasText: 'Soak' })).toBeVisible();
    await expect(page.locator('a', { hasText: 'Help' })).toHaveAttribute('rel', 'noopener noreferrer nofollow');
    expect(await enforced(page)).toEqual([]);
  });

  test('if unsanitized HTML ever reached the page, the ENFORCED policy blocks the inline handler (script-src-attr none)', async ({ page }) => {
    await watchCsp(page);
    await page.route(`**/api/v1/product-display/product/${PRODUCT_WITH_S3_IMAGES}`, async (route) => {
      const res = await route.fetch();
      const body = await res.json();
      body.data.resolved_values.description = '<p>x</p><img src="/no-such.png" onerror="window.__xss = 1">';
      await route.fulfill({ response: res, json: body });
    });
    await page.goto(`/products/${PRODUCT_WITH_S3_IMAGES}`, { waitUntil: 'networkidle' });
    // The injected element is in the page (render path unchanged)…
    await expect(page.locator('img[src="/no-such.png"]')).toHaveCount(1);
    // …but its handler never ran: the enforced policy refused it.
    expect(await page.evaluate(() => (window as unknown as { __xss?: number }).__xss)).toBeUndefined();
    const all = await violations(page);
    expect(all.filter((v) => v.disposition === 'enforce' && v.directive === 'script-src-attr').length).toBeGreaterThan(0);
    // The strict Report-Only policy still sees it too (none exists once it is the enforced one).
    if (!(await nonceEnforced(page))) {
      expect(all.filter((v) => v.disposition === 'report' && v.directive === 'script-src-attr').length).toBeGreaterThan(0);
    }
    // Nothing else was refused: only the injected handler.
    expect(all.filter((v) => v.disposition === 'enforce' && v.directive !== 'script-src-attr')).toEqual([]);
  });

  test('legitimate interactions still work under script-src-attr none (React handlers are attached in JS)', async ({ page }) => {
    await watchCsp(page);
    await page.goto('/login');
    await page.getByPlaceholder('01XXXXXXXXX').fill('01990000999');
    await expect(page.getByPlaceholder('01XXXXXXXXX')).toHaveValue('01990000999'); // onChange handler ran
    await page.goto(`/products/${PRODUCT_WITH_S3_IMAGES}`, { waitUntil: 'networkidle' });
    await page.getByRole('button').first().click({ trial: true }); // clickable, hydrated
    expect(await enforced(page)).toEqual([]);
  });
});

test.describe('friendly rate-limit message', () => {
  test('a parallel-login 429 shows plain language with the wait — never LOGIN_RATE_LIMITED', async ({ page }) => {
    await page.route('**/api/v1/auth/login', (route) =>
      route.fulfill({
        status: 429,
        headers: { 'retry-after': '9', 'content-type': 'application/json' },
        body: JSON.stringify({ success: false, statusCode: 429, message: 'LOGIN_RATE_LIMITED' }),
      }),
    );
    await page.goto('/login');
    await page.getByPlaceholder('01XXXXXXXXX').fill(PHONE_A);
    await page.getByPlaceholder('Enter your password').fill('not-the-real-one');
    await page.getByRole('button', { name: 'Sign In' }).click();
    await expect(page.getByText('Please try again in about 9 seconds', { exact: false })).toBeVisible();
    await expect(page.getByText('LOGIN_RATE_LIMITED')).toHaveCount(0);
  });
});

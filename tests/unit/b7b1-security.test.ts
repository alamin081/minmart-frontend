/**
 * B7b-1 — CSP / security headers, the CSP report collector, and friendly
 * rate-limit messages (no raw LOGIN_RATE_LIMITED / REFRESH_RATE_LIMITED).
 */
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';
import apiClient from '@/lib/api/client';
import { useAuthStore } from '@/stores/auth.store';
import { getApiErrorMessage } from '@/lib/utils/error';
import { describeWait, rateLimitMessage } from '@/lib/api/error-codes';
import {
  CSP_REPORT_PATH,
  OSM_TILES,
  S3_ORIGIN,
  SECURITY_HEADERS,
  enforcedCsp,
  newNonce,
  reportOnlyCsp,
  documentCspHeaders,
  nonceCspEnforced,
} from '@/lib/security/csp';
import { middleware } from '@/middleware';
import { POST as cspReport, safeSource, summarize } from '@/app/csp-report/route';
import nextConfig from '@/next.config';
import { fakeServer, path, resetAuth, stubLocation } from './helpers';

const directives = (csp: string) =>
  Object.fromEntries(csp.split(';').map((d) => d.trim().split(/\s+/)).map(([k, ...v]) => [k, v]));

// ═══════════════════════════════════════════════════════════════
describe('enforced CSP (production)', () => {
  const d = directives(enforcedCsp(false));

  it('script-src is the approved baseline: self + unsafe-inline, NO unsafe-eval', () => {
    expect(d['script-src']).toEqual(["'self'", "'unsafe-inline'"]);
  });

  it('locks down plugins, base, forms, framing', () => {
    expect(d['object-src']).toEqual(["'none'"]);
    expect(d['base-uri']).toEqual(["'self'"]);
    expect(d['form-action']).toEqual(["'self'"]);
    expect(d['frame-ancestors']).toEqual(["'none'"]);
    expect(d['default-src']).toEqual(["'self'"]);
    expect(d['connect-src']).toEqual(["'self'"]);
  });

  it('images only from self, data:, blob:, the verified S3 bucket and OSM tiles — no wildcard, no picsum', () => {
    expect(d['img-src']).toEqual(["'self'", 'data:', 'blob:', S3_ORIGIN, OSM_TILES]);
    expect(S3_ORIGIN).toBe('https://minmart.s3.ap-south-1.amazonaws.com');
    expect(enforcedCsp(false)).not.toMatch(/picsum|\*\.amazonaws|https:(?!\/\/)|\s\*(\s|;|$)/);
  });

  it('frames only YouTube embeds', () => {
    expect(d['frame-src']).toEqual(['https://www.youtube.com']);
  });

  it('development only adds what next dev needs', () => {
    const dev = directives(enforcedCsp(true));
    expect(dev['script-src']).toContain("'unsafe-eval'");
    expect(dev['connect-src']).toEqual(["'self'", 'ws:', 'wss:']);
  });
});

describe('Report-Only CSP (strict, nonce-based)', () => {
  const d = directives(reportOnlyCsp('abc123=='));

  it('nonce + strict-dynamic, no unsafe-inline for scripts, inline handlers refused', () => {
    expect(d['script-src']).toEqual(["'self'", "'nonce-abc123=='", "'strict-dynamic'"]);
    expect(d['script-src-attr']).toEqual(["'none'"]);
    expect(reportOnlyCsp('x')).not.toMatch(/script-src[^;]*unsafe-inline/);
  });

  it('reports to /csp-report (report-uri and report-to)', () => {
    expect(d['report-uri']).toEqual([CSP_REPORT_PATH]);
    expect(d['report-to']).toEqual(['csp']);
  });

  it('nonces are 128-bit, base64, and never repeat', () => {
    const seen = new Set(Array.from({ length: 200 }, () => newNonce()));
    expect(seen.size).toBe(200);
    for (const n of seen) expect(n).toMatch(/^[A-Za-z0-9+/]{22}==$/);
  });
});

describe('next.config.ts', () => {
  it('drops X-Powered-By', () => {
    expect(nextConfig.poweredByHeader).toBe(false);
  });

  it('sends the enforced CSP + security headers on every non-API path', async () => {
    const rules = await nextConfig.headers!();
    expect(rules).toHaveLength(1);
    expect(rules[0].source).toBe('/((?!api/).*)');
    const keys = Object.fromEntries(rules[0].headers.map((h) => [h.key, h.value]));
    expect(keys['Content-Security-Policy']).toBe(enforcedCsp(process.env.NODE_ENV === 'development'));
    expect(keys['X-Content-Type-Options']).toBe('nosniff');
    expect(keys['Referrer-Policy']).toBe('strict-origin-when-cross-origin');
    expect(keys['X-Frame-Options']).toBe('DENY');
    expect(keys['Permissions-Policy']).toMatch(/camera=\(\).*geolocation=\(self\).*payment=\(\)/);
  });

  it('every static security header is set exactly once', () => {
    const names = SECURITY_HEADERS.map((h) => h.key.toLowerCase());
    expect(new Set(names).size).toBe(names.length);
  });
});

describe('middleware', () => {
  const run = (url: string, headers: Record<string, string> = {}) => middleware(new NextRequest(new URL(url, 'http://localhost:4000'), { headers }));

  it('pages get the Report-Only CSP with a fresh nonce per request + Reporting-Endpoints', () => {
    const a = run('/products/1').headers.get('content-security-policy-report-only')!;
    const b = run('/products/1').headers.get('content-security-policy-report-only')!;
    expect(a).toMatch(/'nonce-[A-Za-z0-9+/]{22}=='/);
    expect(a).not.toBe(b);
    expect(run('/').headers.get('reporting-endpoints')).toBe(`csp="${CSP_REPORT_PATH}"`);
  });

  it('API requests: no CSP added; B6 X-Forwarded-For hygiene unchanged', () => {
    const res = run('/api/v1/health', { 'x-forwarded-for': '6.6.6.6' });
    expect(res.headers.get('content-security-policy-report-only')).toBeNull();
    expect(res.headers.get('x-middleware-request-x-forwarded-for')).toBeNull();
  });

  it('the report endpoint itself gets no policy; redirects still work', () => {
    expect(run(CSP_REPORT_PATH).headers.get('content-security-policy-report-only')).toBeNull();
    expect(run('/category').headers.get('location')).toMatch(/\/categories$/);
  });
});

// ═══════════════════════════════════════════════════════════════
describe('/csp-report collector', () => {
  const post = (body: string, type = 'application/csp-report') =>
    cspReport(new NextRequest('http://localhost:4000/csp-report', { method: 'POST', body, headers: { 'content-type': type } }));

  it('logs directive, blocked ORIGIN and page path only — never query strings', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const res = await post(JSON.stringify({ 'csp-report': {
      'effective-directive': 'script-src-elem',
      'blocked-uri': 'https://evil.example/x.js?token=SECRET123',
      'document-uri': 'http://localhost:4000/products/5?session=abc',
      disposition: 'report',
    } }));
    expect(res.status).toBe(204);
    const line = warn.mock.calls.map((c) => c.join(' ')).join('\n');
    expect(line).toContain('[CSP] report script-src-elem blocked=https://evil.example page=/products/5');
    expect(line).not.toMatch(/SECRET123|session=abc|x\.js/);
  });

  it('understands the Reporting API format too', async () => {
    expect(summarize([{ type: 'csp-violation', body: { effectiveDirective: 'script-src-elem', blockedURL: 'inline', documentURL: 'http://h/a?b=1', disposition: 'report' } }])).toEqual([
      { directive: 'script-src-elem', blocked: 'inline', page: '/a', disposition: 'report' },
    ]);
  });

  it('oversized or malformed bodies are ignored with 204', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    expect((await post('x'.repeat(17 * 1024))).status).toBe(204);
    expect((await post('{not json')).status).toBe(204);
    expect(warn).not.toHaveBeenCalled();
  });

  it('safeSource keeps keywords, reduces URLs to their origin, hides the rest', () => {
    expect(safeSource('inline')).toBe('inline');
    expect(safeSource('https://a.example:8443/p?q=1')).toBe('https://a.example:8443');
    expect(safeSource('javascript:alert(1)')).toBe('javascript:');
    expect(safeSource('not a url')).toBe('other');
  });
});

// ═══════════════════════════════════════════════════════════════
describe('friendly rate-limit messages', () => {
  it('describeWait', () => {
    expect(describeWait(undefined)).toBe('in a few seconds');
    expect(describeWait(2)).toBe('in a few seconds');
    expect(describeWait(9)).toBe('in about 9 seconds');
    expect(describeWait(120)).toBe('in about 2 minutes');
  });

  it('codes become plain language; any 429 is covered; other errors are not', () => {
    expect(rateLimitMessage('LOGIN_RATE_LIMITED', 429, 9)).toBe('A sign-in for this number is already being checked. Please try again in about 9 seconds.');
    expect(rateLimitMessage('REFRESH_RATE_LIMITED', 429, 60)).toBe('Your session is refreshing too often. Please try again in about 60 seconds — you are still signed in.');
    expect(rateLimitMessage('ThrottlerException: Too Many Requests', 429, 30)).toBe('Too many attempts. Please wait and try again in about 30 seconds.');
    expect(rateLimitMessage('Invalid phone or password', 401)).toBeNull();
  });

  it('getApiErrorMessage never shows a raw code — normalized ApiError and raw axios shapes', () => {
    const normalized = { status: 429, message: 'x', data: { message: 'LOGIN_RATE_LIMITED' }, retryAfterSeconds: 2 };
    const raw = { response: { status: 429, data: { message: 'REFRESH_RATE_LIMITED' }, headers: { 'retry-after': '45' } } };
    expect(getApiErrorMessage(normalized)).toBe('A sign-in for this number is already being checked. Please try again in a few seconds.');
    expect(getApiErrorMessage(raw)).toContain('in about 45 seconds — you are still signed in');
    for (const m of [getApiErrorMessage(normalized), getApiErrorMessage(raw)]) expect(m).not.toMatch(/RATE_LIMITED/);
  });

  it('other errors keep their server message', () => {
    expect(getApiErrorMessage({ status: 401, data: { message: 'Invalid phone or password' } })).toBe('Invalid phone or password');
  });
});

describe('API client: 429 handling', () => {
  beforeEach(() => {
    resetAuth();
    useAuthStore.getState().login({ id: 1, role: 'USER', full_name: 'K', phone: '017' }, 'old-access');
  });

  it('login 429 → ApiError with the friendly message and retryAfterSeconds', async () => {
    fakeServer(() => ({ status: 429, data: { success: false, message: 'LOGIN_RATE_LIMITED' }, headers: { 'retry-after': '2' } }));
    const err = await apiClient.post('/auth/login', {}).catch((e) => e);
    expect(err).toMatchObject({ status: 429, retryAfterSeconds: 2 });
    expect(err.message).toBe('A sign-in for this number is already being checked. Please try again in a few seconds.');
    expect(getApiErrorMessage(err)).toBe(err.message);
  });

  it('a request whose refresh was rate-limited fails as "still signed in, wait" — not "session expired"', async () => {
    const assign = stubLocation();
    fakeServer((c) => (path(c) === '/auth/refresh' ? { status: 429, data: { message: 'REFRESH_RATE_LIMITED' }, headers: { 'retry-after': '40' } } : { status: 401 }));
    const err = await apiClient.get('/orders/my').catch((e) => e);
    expect(err).toMatchObject({ status: 429, retryAfterSeconds: 40, data: { message: 'REFRESH_RATE_LIMITED' } });
    expect(err.message).toContain('you are still signed in');
    expect(err.message).not.toMatch(/expired|RATE_LIMITED/);
    expect(useAuthStore.getState().status).toBe('authenticated');
    expect(assign).not.toHaveBeenCalled();
  });
});

// ═══════════════════════════════════════════════════════════════
describe('nonce CSP (after B7b-2)', () => {
  const run = (url: string) => middleware(new NextRequest(new URL(url, 'http://localhost:4000')));
  const nonceOf = (csp: string | null) => csp?.match(/'nonce-([^']+)'/)?.[1];
  const withEnv = (env: Record<string, string | undefined>, fn: () => void) => {
    const saved = { ...process.env };
    Object.assign(process.env, env);
    for (const [k, v] of Object.entries(env)) if (v === undefined) delete process.env[k];
    try { fn(); } finally { process.env = saved; }
  };

  it('the nonce handed to rendering (request CSP + x-nonce) is the one in the response policy', () => {
    withEnv({ CSP_NONCE_ENFORCE: undefined }, () => {
      const res = run('/products/1');
      const forwarded = res.headers.get('x-middleware-request-content-security-policy');
      const ro = res.headers.get('content-security-policy-report-only');
      expect(nonceOf(forwarded)).toBeTruthy();
      expect(nonceOf(forwarded)).toBe(nonceOf(ro));
      expect(res.headers.get('x-middleware-request-x-nonce')).toBe(nonceOf(ro));
    });
  });

  it('flag off (the default): middleware adds only the strict Report-Only policy — the enforced baseline stays in next.config.ts', () => {
    withEnv({ CSP_NONCE_ENFORCE: undefined }, () => {
      const res = run('/');
      // A Content-Security-Policy set here would be copied onto the rendered
      // request by Next and hide the nonce (resolve-routes.js) — never set it.
      expect(res.headers.get('content-security-policy')).toBeNull();
      expect(res.headers.get('content-security-policy-report-only')).toMatch(/script-src 'self' 'nonce-[^']+' 'strict-dynamic'/);
    });
  });

  it('flag on (production): the strict nonce policy is ENFORCED, no unsafe-inline, violations still reported', () => {
    withEnv({ CSP_NONCE_ENFORCE: 'true', NODE_ENV: 'production' }, () => {
      const res = run('/checkout');
      const csp = res.headers.get('content-security-policy')!;
      expect(csp).toMatch(/script-src 'self' 'nonce-[^']+' 'strict-dynamic'/);
      expect(csp).not.toMatch(/script-src[^;]*unsafe-inline/);
      expect(csp).toMatch(/script-src-attr 'none'/);
      expect(csp).toContain(`report-uri ${CSP_REPORT_PATH}`);
      expect(res.headers.get('content-security-policy-report-only')).toBeNull();
      expect(nonceOf(csp)).toBe(nonceOf(res.headers.get('x-middleware-request-content-security-policy')));
    });
  });

  it('the flag accepts only "true"; next dev is never enforced', () => {
    expect(nonceCspEnforced({ CSP_NONCE_ENFORCE: '1', NODE_ENV: 'production' })).toBe(false);
    expect(nonceCspEnforced({ CSP_NONCE_ENFORCE: 'TRUE', NODE_ENV: 'production' })).toBe(false);
    expect(nonceCspEnforced({ CSP_NONCE_ENFORCE: 'true', NODE_ENV: 'development' })).toBe(false);
    expect(nonceCspEnforced({ CSP_NONCE_ENFORCE: 'true', NODE_ENV: 'production' })).toBe(true);
  });

  it('documentCspHeaders: an enforced policy only when enforcing; Reporting-Endpoints always', () => {
    for (const enforce of [true, false]) {
      const h = documentCspHeaders('n0nce', { enforce });
      expect(Object.keys(h).filter((k) => k === 'Content-Security-Policy')).toHaveLength(enforce ? 1 : 0);
      expect(h['Reporting-Endpoints']).toBe(`csp="${CSP_REPORT_PATH}"`);
    }
  });

  it('/api/* is untouched: no CSP, no nonce forwarded', () => {
    withEnv({ CSP_NONCE_ENFORCE: 'true', NODE_ENV: 'production' }, () => {
      const res = run('/api/v1/health');
      expect(res.headers.get('content-security-policy')).toBeNull();
      expect(res.headers.get('x-middleware-request-x-nonce')).toBeNull();
    });
  });
});

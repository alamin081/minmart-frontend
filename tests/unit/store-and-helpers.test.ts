/**
 * B6 — store persistence, CSRF cookie, cross-tab channel, X-Forwarded-For hygiene.
 */
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useAuthStore } from '@/stores/auth.store';
import { APP_CONFIG } from '@/config/constants';
import { readCsrfToken } from '@/lib/auth/csrf';
import { broadcastAuthEvent, onAuthEvent, withRefreshLock, __resetCrossTabForTests } from '@/lib/auth/cross-tab';
import { endSessionLocally, readLegacyRefreshToken } from '@/lib/auth/session';
import { sanitizeForwardedFor } from '@/middleware';
import { resetAuth } from './helpers';

const USER = { id: 1, role: 'USER' as const, full_name: 'K', phone: '017' };

beforeEach(resetAuth);

describe('auth store', () => {
  it('persists ONLY the user — never an access or refresh token', () => {
    useAuthStore.getState().login(USER, 'secret-access-token');
    useAuthStore.getState().setAccessToken('another-secret');
    const raw = localStorage.getItem(APP_CONFIG.AUTH_STORAGE_KEY)!;
    expect(JSON.parse(raw).state).toEqual({ user: USER });
    expect(raw).not.toContain('secret');
    expect(Object.keys(localStorage).join(',')).not.toMatch(/token/i);
    for (const k of Object.keys(localStorage)) expect(localStorage.getItem(k)).not.toMatch(/access_token|refresh_token/);
  });

  it('does not write the pre-B6 key', () => {
    useAuthStore.getState().login(USER, 'x');
    expect(localStorage.getItem(APP_CONFIG.TOKEN_STORAGE_KEY)).toBeNull();
  });

  it('status drives isAuthenticated', () => {
    expect(useAuthStore.getState()).toMatchObject({ status: 'initializing', isAuthenticated: false });
    useAuthStore.getState().setAccessToken('t');
    expect(useAuthStore.getState()).toMatchObject({ status: 'authenticated', isAuthenticated: true });
    useAuthStore.getState().setStatus('unavailable');
    expect(useAuthStore.getState().isAuthenticated).toBe(false);
    useAuthStore.getState().logout();
    expect(useAuthStore.getState()).toMatchObject({ status: 'anonymous', user: null, access_token: null });
  });
});

describe('legacy key helpers', () => {
  it('reads the refresh token a pre-B6 build stored, and ignores junk', () => {
    expect(readLegacyRefreshToken()).toBeNull();
    localStorage.setItem(APP_CONFIG.TOKEN_STORAGE_KEY, '{"state":{"refresh_token":"rt"}}');
    expect(readLegacyRefreshToken()).toBe('rt');
    localStorage.setItem(APP_CONFIG.TOKEN_STORAGE_KEY, 'not json');
    expect(readLegacyRefreshToken()).toBeNull();
  });

  it('endSessionLocally: store anonymous, old key removed, other tabs told', () => {
    __resetCrossTabForTests();
    const received: unknown[] = [];
    const other = new BroadcastChannel(APP_CONFIG.AUTH_CHANNEL);
    other.onmessage = (e) => received.push(e.data);
    useAuthStore.getState().login(USER, 't');
    localStorage.setItem(APP_CONFIG.TOKEN_STORAGE_KEY, '{"state":{"refresh_token":"rt"}}');
    endSessionLocally();
    expect(useAuthStore.getState().status).toBe('anonymous');
    expect(localStorage.getItem(APP_CONFIG.TOKEN_STORAGE_KEY)).toBeNull();
    return vi.waitFor(() => expect(received).toContainEqual({ type: 'logged-out' })).finally(() => other.close());
  });
});

describe('CSRF cookie', () => {
  it('reads mm_csrf fresh each time', () => {
    expect(readCsrfToken()).toBeNull();
    document.cookie = 'other=1; path=/';
    document.cookie = 'mm_csrf=abc_DEF-123; path=/';
    expect(readCsrfToken()).toBe('abc_DEF-123');
    document.cookie = 'mm_csrf=rotated; path=/';
    expect(readCsrfToken()).toBe('rotated');
  });
});

describe('cross-tab channel', () => {
  it('delivers token-refreshed and logged-out to other tabs; ignores junk', async () => {
    __resetCrossTabForTests();
    const got: unknown[] = [];
    const otherTab = new BroadcastChannel(APP_CONFIG.AUTH_CHANNEL);
    const sender = new BroadcastChannel(APP_CONFIG.AUTH_CHANNEL);
    const off = onAuthEvent((e) => got.push(e));
    sender.postMessage({ type: 'token-refreshed', access_token: 'shared' });
    sender.postMessage({ type: 'logged-out' });
    sender.postMessage({ type: 'evil', access_token: 1 });
    await vi.waitFor(() => expect(got).toEqual([{ type: 'token-refreshed', access_token: 'shared' }, { type: 'logged-out' }]));
    off();
    otherTab.close();
    sender.close();
    broadcastAuthEvent({ type: 'logged-out' }); // never throws
  });

  it('withRefreshLock serialises through navigator.locks when available, and still runs without it', async () => {
    const order: string[] = [];
    const request = vi.fn(async (_name: string, fn: () => Promise<unknown>) => fn());
    Object.defineProperty(navigator, 'locks', { configurable: true, value: { request } });
    await withRefreshLock(async () => order.push('a'));
    expect(request).toHaveBeenCalledWith(APP_CONFIG.AUTH_REFRESH_LOCK, expect.any(Function));
    Object.defineProperty(navigator, 'locks', { configurable: true, value: undefined });
    await withRefreshLock(async () => order.push('b'));
    expect(order).toEqual(['a', 'b']);
  });
});

describe('middleware: X-Forwarded-For hygiene for /api/*', () => {
  it('via Cloudflare: X-Forwarded-For becomes exactly CF-Connecting-IP (client-typed prefix discarded)', () => {
    const h = sanitizeForwardedFor(new Headers({ 'x-forwarded-for': '203.0.113.55, 119.15.154.137', 'cf-connecting-ip': '119.15.154.137' }));
    expect(h.get('x-forwarded-for')).toBe('119.15.154.137');
  });

  it('IPv6 CF-Connecting-IP is accepted', () => {
    expect(sanitizeForwardedFor(new Headers({ 'cf-connecting-ip': '2001:db8::1' })).get('x-forwarded-for')).toBe('2001:db8::1');
  });

  it('no Cloudflare header (direct :4000): a spoofed X-Forwarded-For is removed', () => {
    const h = sanitizeForwardedFor(new Headers({ 'x-forwarded-for': '203.0.113.77' }));
    expect(h.has('x-forwarded-for')).toBe(false);
  });

  it.each([['not-an-ip'], ['1.2.3.4, 5.6.7.8'], ['999.1.1.1'], ['']])('a malformed CF-Connecting-IP (%p) is not trusted', (cf) => {
    const h = sanitizeForwardedFor(new Headers({ 'x-forwarded-for': '203.0.113.9', 'cf-connecting-ip': cf }));
    expect(h.has('x-forwarded-for')).toBe(false);
  });

  it('other headers (cookies, authorization) pass through untouched', () => {
    const h = sanitizeForwardedFor(new Headers({ cookie: 'mm_rt=x', authorization: 'Bearer a' }));
    expect(h.get('cookie')).toBe('mm_rt=x');
    expect(h.get('authorization')).toBe('Bearer a');
  });
});

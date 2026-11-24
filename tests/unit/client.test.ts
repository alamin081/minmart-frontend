/**
 * B6 — API client: token from memory, cookie+CSRF refresh, single-flight,
 * error policy (only a 401 from refresh signs the user out).
 */
import { beforeEach, describe, expect, it, vi } from 'vitest';
import apiClient, { refreshAccessToken, RefreshUnavailableError, SessionEndedError } from '@/lib/api/client';
import { useAuthStore } from '@/stores/auth.store';
import { APP_CONFIG } from '@/config/constants';
import * as crossTab from '@/lib/auth/cross-tab';
import { fakeServer, header, ok, path, resetAuth, stubLocation } from './helpers';

beforeEach(() => {
  resetAuth();
  useAuthStore.getState().login({ id: 1, role: 'USER', full_name: 'K', phone: '017' }, 'old-access');
});

describe('request interceptor', () => {
  it('sends the in-memory access token; never reads localStorage', async () => {
    localStorage.setItem(APP_CONFIG.TOKEN_STORAGE_KEY, JSON.stringify({ state: { access_token: 'stale-from-storage' } }));
    const calls = fakeServer(() => ok({}));
    await apiClient.get('/users/profile');
    expect(header(calls[0], 'Authorization')).toBe('Bearer old-access');
  });
});

describe('401 → cookie refresh → retry', () => {
  it('refreshes with NO body token and the CSRF header from mm_csrf, then retries with the new token', async () => {
    document.cookie = 'mm_csrf=csrf-123; path=/';
    const broadcast = vi.spyOn(crossTab, 'broadcastAuthEvent');
    const calls = fakeServer((c) => {
      if (path(c) === '/auth/refresh') return ok({ rotated: true, access_token: 'new-access' });
      return header(c, 'Authorization') === 'Bearer new-access' ? ok({ me: 1 }) : { status: 401 };
    });

    const res = await apiClient.get('/users/profile');

    expect(res.data.data).toEqual({ me: 1 });
    const refresh = calls.find((c) => path(c) === '/auth/refresh')!;
    expect(JSON.parse(String(refresh.data ?? '{}'))).toEqual({});
    expect(header(refresh, 'X-CSRF-Token')).toBe('csrf-123');
    expect(refresh.withCredentials).toBe(true);
    expect(useAuthStore.getState().access_token).toBe('new-access');
    expect(broadcast).toHaveBeenCalledWith({ type: 'token-refreshed', access_token: 'new-access' });
  });

  it('a burst of 401s triggers exactly ONE refresh', async () => {
    const calls = fakeServer((c) => {
      if (path(c) === '/auth/refresh') return ok({ rotated: true, access_token: 'new-access' });
      return header(c, 'Authorization') === 'Bearer new-access' ? ok({}) : { status: 401 };
    });
    await Promise.all([apiClient.get('/a'), apiClient.get('/b'), apiClient.get('/c'), apiClient.get('/d')]);
    expect(calls.filter((c) => path(c) === '/auth/refresh')).toHaveLength(1);
  });

  it('rotated:false (another tab won) → one retry with the now-current cookie', async () => {
    let n = 0;
    const calls = fakeServer((c) => {
      if (path(c) === '/auth/refresh') return ++n === 1 ? ok({ rotated: false }) : ok({ rotated: true, access_token: 'second' });
      return header(c, 'Authorization') === 'Bearer second' ? ok({}) : { status: 401 };
    });
    await apiClient.get('/x');
    expect(calls.filter((c) => path(c) === '/auth/refresh')).toHaveLength(2);
    expect(useAuthStore.getState().access_token).toBe('second');
  });

  it.each([400, 403])('refresh %i (AMBIGUOUS / CSRF) → one retry, then success', async (first) => {
    let n = 0;
    fakeServer((c) => {
      if (path(c) === '/auth/refresh') return ++n === 1 ? { status: first } : ok({ rotated: true, access_token: 'ok' });
      return header(c, 'Authorization') === 'Bearer ok' ? ok({}) : { status: 401 };
    });
    await apiClient.get('/x');
    expect(n).toBe(2);
  });
});

describe('error policy', () => {
  it('ONLY a 401 from refresh signs out: store cleared, legacy key removed, other tabs told, redirect to login', async () => {
    const assign = stubLocation('/orders');
    localStorage.setItem(APP_CONFIG.TOKEN_STORAGE_KEY, '{"state":{"refresh_token":"x"}}');
    const broadcast = vi.spyOn(crossTab, 'broadcastAuthEvent');
    fakeServer((c) => (path(c) === '/auth/refresh' ? { status: 401 } : { status: 401 }));

    await expect(apiClient.get('/x')).rejects.toMatchObject({ status: 401 });

    expect(useAuthStore.getState()).toMatchObject({ status: 'anonymous', access_token: null, user: null });
    expect(localStorage.getItem(APP_CONFIG.TOKEN_STORAGE_KEY)).toBeNull();
    expect(broadcast).toHaveBeenCalledWith({ type: 'logged-out' });
    expect(assign).toHaveBeenCalledWith('/login?redirect=%2Forders');
  });

  it('429 with a long Retry-After: NOT a logout — the request fails, the user stays signed in', async () => {
    const assign = stubLocation();
    fakeServer((c) => (path(c) === '/auth/refresh' ? { status: 429, headers: { 'retry-after': '30' } } : { status: 401 }));
    await expect(apiClient.get('/x')).rejects.toBeTruthy();
    expect(useAuthStore.getState().status).toBe('authenticated');
    expect(assign).not.toHaveBeenCalled();
    await expect(refreshAccessToken()).rejects.toMatchObject({ reason: 'rate-limited', retryAfterSeconds: 30 });
  });

  it('429 with a short Retry-After is waited out and retried once', async () => {
    let n = 0;
    fakeServer((c) => {
      if (path(c) === '/auth/refresh') return ++n === 1 ? { status: 429, headers: { 'retry-after': '1' } } : ok({ rotated: true, access_token: 'later' });
      return header(c, 'Authorization') === 'Bearer later' ? ok({}) : { status: 401 };
    });
    await apiClient.get('/x');
    expect(n).toBe(2);
  });

  it.each([['network', 'network' as const], ['500', { status: 500 }]])('refresh %s error: NOT a logout', async (_l, reply) => {
    const assign = stubLocation();
    fakeServer((c) => (path(c) === '/auth/refresh' ? reply : { status: 401 }));
    await expect(apiClient.get('/x')).rejects.toBeTruthy();
    expect(useAuthStore.getState().status).toBe('authenticated');
    expect(assign).not.toHaveBeenCalled();
  });

  it('refreshAccessToken classifies: 401 → SessionEndedError, network → RefreshUnavailableError', async () => {
    fakeServer(() => ({ status: 401 }));
    await expect(refreshAccessToken()).rejects.toBeInstanceOf(SessionEndedError);
    fakeServer(() => 'network');
    await expect(refreshAccessToken()).rejects.toBeInstanceOf(RefreshUnavailableError);
  });

  it('401 on login/signup is not treated as an expired token (no refresh)', async () => {
    const calls = fakeServer(() => ({ status: 401 }));
    await expect(apiClient.post('/auth/login', {})).rejects.toBeTruthy();
    expect(calls.filter((c) => path(c) === '/auth/refresh')).toHaveLength(0);
  });

  it('403 PASSWORD_CHANGE_REQUIRED → redirect to /change-password (no logout)', async () => {
    const assign = stubLocation('/orders');
    fakeServer(() => ({ status: 403, data: { success: false, message: 'PASSWORD_CHANGE_REQUIRED' } }));
    await expect(apiClient.get('/orders/my')).rejects.toMatchObject({ status: 403 });
    expect(assign).toHaveBeenCalledWith('/change-password');
    expect(useAuthStore.getState().status).toBe('authenticated');
  });
});

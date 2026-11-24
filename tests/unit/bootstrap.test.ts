/**
 * B6 — boot sequence (06 §3.2, §4): cookie refresh → /auth/me; legacy
 * localStorage migration; 429/network never mean "anonymous".
 */
import { beforeEach, describe, expect, it } from 'vitest';
import { bootstrapAuth } from '@/lib/auth/bootstrap';
import { useAuthStore } from '@/stores/auth.store';
import { APP_CONFIG } from '@/config/constants';
import { fakeServer, ok, path, resetAuth, type Reply } from './helpers';

const USER = { id: 7, full_name: 'K', phone: '017', email: null, role: 'USER', status: 'active' };
const LEGACY = JSON.stringify({ state: { user: USER, access_token: 'old-a', refresh_token: 'legacy-rt', isAuthenticated: true }, version: 0 });

function server(refresh: (body: unknown) => Reply) {
  return fakeServer((c) => {
    if (path(c) === '/auth/refresh') return refresh(JSON.parse(String(c.data ?? '{}')));
    if (path(c) === '/auth/me') return ok(USER);
    return { status: 404 };
  });
}

beforeEach(resetAuth);

describe('bootstrapAuth', () => {
  it('cookie session: refresh → me → authenticated; no token anywhere in localStorage', async () => {
    const calls = server(() => ok({ rotated: true, access_token: 'a1' }));
    await bootstrapAuth();
    expect(useAuthStore.getState()).toMatchObject({ status: 'authenticated', access_token: 'a1', user: USER });
    expect(calls.map(path)).toEqual(['/auth/refresh', '/auth/me']);
    expect(JSON.stringify({ ...localStorage })).not.toMatch(/token/i);
  });

  it('a working cookie session also deletes a stale pre-B6 key', async () => {
    localStorage.setItem(APP_CONFIG.TOKEN_STORAGE_KEY, LEGACY);
    server(() => ok({ rotated: true, access_token: 'a1' }));
    await bootstrapAuth();
    expect(localStorage.getItem(APP_CONFIG.TOKEN_STORAGE_KEY)).toBeNull();
  });

  it('401 and no legacy token → anonymous', async () => {
    server(() => ({ status: 401 }));
    await bootstrapAuth();
    expect(useAuthStore.getState()).toMatchObject({ status: 'anonymous', access_token: null });
  });

  it('401 + legacy token → presented ONCE in the body → migrated to the cookie; old key deleted', async () => {
    localStorage.setItem(APP_CONFIG.TOKEN_STORAGE_KEY, LEGACY);
    const bodies: unknown[] = [];
    server((body) => {
      bodies.push(body);
      return (body as { refresh_token?: string }).refresh_token === 'legacy-rt' ? ok({ rotated: true, access_token: 'migrated' }) : { status: 401 };
    });
    await bootstrapAuth();
    expect(bodies).toEqual([{}, { refresh_token: 'legacy-rt' }]);
    expect(useAuthStore.getState()).toMatchObject({ status: 'authenticated', access_token: 'migrated', user: USER });
    expect(localStorage.getItem(APP_CONFIG.TOKEN_STORAGE_KEY)).toBeNull();
  });

  it.each([401, 403, 400])('legacy token refused (%i) → old key deleted, anonymous', async (status) => {
    localStorage.setItem(APP_CONFIG.TOKEN_STORAGE_KEY, LEGACY);
    server((body) => ((body as { refresh_token?: string }).refresh_token ? { status } : { status: 401 }));
    await bootstrapAuth();
    expect(localStorage.getItem(APP_CONFIG.TOKEN_STORAGE_KEY)).toBeNull();
    expect(useAuthStore.getState().status).toBe('anonymous');
  });

  it('legacy attempt hits a network error → old key KEPT for the next load; status unavailable (not anonymous)', async () => {
    localStorage.setItem(APP_CONFIG.TOKEN_STORAGE_KEY, LEGACY);
    server((body) => ((body as { refresh_token?: string }).refresh_token ? 'network' : { status: 401 }));
    await bootstrapAuth();
    expect(localStorage.getItem(APP_CONFIG.TOKEN_STORAGE_KEY)).toBe(LEGACY);
    expect(useAuthStore.getState().status).toBe('unavailable');
  });

  it('429 on the boot refresh → unavailable, never anonymous', async () => {
    useAuthStore.setState({ user: USER as never });
    server(() => ({ status: 429, headers: { 'retry-after': '60' } }));
    await bootstrapAuth();
    expect(useAuthStore.getState().status).toBe('unavailable');
    expect(useAuthStore.getState().user).toEqual(USER); // chrome keeps the persisted user
  });

  it('network error on the boot refresh → unavailable', async () => {
    server(() => 'network');
    await bootstrapAuth();
    expect(useAuthStore.getState().status).toBe('unavailable');
  });

  it('runs once per page load; retry=true starts a new attempt', async () => {
    let n = 0;
    server(() => (++n === 1 ? 'network' : ok({ rotated: true, access_token: 'a2' })));
    await Promise.all([bootstrapAuth(), bootstrapAuth()]);
    expect(n).toBe(1);
    await bootstrapAuth(true);
    expect(useAuthStore.getState().status).toBe('authenticated');
  });
});

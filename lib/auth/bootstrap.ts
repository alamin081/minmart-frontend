/**
 * ============================================================
 * Auth bootstrap (06 §3.2, §4) — runs once per page load
 * ============================================================
 *
 *   status = initializing
 *   POST /auth/refresh (mm_rt cookie + X-CSRF-Token)
 *     200  → access token into memory → GET /auth/me → authenticated
 *     401  → no cookie session. If a pre-B6 build left a refresh token in
 *            localStorage, present it ONCE in the body: the server rotates
 *            it and moves the session onto the cookie (transitional
 *            window, until LEGACY_COOKIE_CUTOVER_AT).
 *              any HTTP answer (200 / 401 / 403 / …) → delete the old key
 *              network error → keep it for the next attempt
 *            → authenticated or anonymous
 *     429 / network / 5xx → unavailable: NOT a logout; UI offers "try again"
 *
 * Guards never redirect while `initializing` or `unavailable`.
 * ============================================================
 */

import axios from 'axios';
import { useAuthStore } from '@/stores/auth.store';
import { authApi } from '@/lib/api/auth.api';
import { postRefresh, refreshAccessToken, SessionEndedError } from '@/lib/api/client';
import { broadcastAuthEvent } from './cross-tab';
import { readLegacyRefreshToken, removeLegacyAuthStorage } from './session';

type MigrationResult = 'migrated' | 'refused' | 'unreachable';

async function migrateLegacySession(token: string): Promise<MigrationResult> {
  try {
    const { data } = await postRefresh(token);
    removeLegacyAuthStorage();
    const accessToken = data?.data?.access_token;
    if (!accessToken) return 'refused';
    useAuthStore.getState().setAccessToken(accessToken);
    broadcastAuthEvent({ type: 'token-refreshed', access_token: accessToken });
    return 'migrated';
  } catch (error) {
    if (axios.isAxiosError(error) && error.response) {
      removeLegacyAuthStorage(); // the server answered: the old token is spent either way
      return 'refused';
    }
    return 'unreachable'; // keep the key; the next load tries again
  }
}

async function loadUser(): Promise<void> {
  try {
    useAuthStore.getState().setUser(await authApi.me());
  } catch {
    // Signed in but the profile call failed (or a forced password change
    // redirected): keep the persisted user for the chrome.
  }
}

async function run(): Promise<void> {
  const store = useAuthStore.getState();
  store.setStatus('initializing');
  try {
    await refreshAccessToken();
    removeLegacyAuthStorage(); // a working cookie session makes any old key obsolete
    await loadUser();
  } catch (error) {
    if (!(error instanceof SessionEndedError)) {
      useAuthStore.getState().setStatus('unavailable');
      return;
    }
    const legacy = readLegacyRefreshToken();
    if (legacy) {
      const result = await migrateLegacySession(legacy);
      if (result === 'migrated') return loadUser();
      if (result === 'unreachable') return useAuthStore.getState().setStatus('unavailable');
    }
    useAuthStore.getState().logout(); // anonymous; clears the persisted user too
  }
}

let boot: Promise<void> | null = null;

/** Start (or join) the boot sequence. `retry` forces a new attempt (the "try again" button). */
export function bootstrapAuth(retry = false): Promise<void> {
  if (!boot || retry) boot = run();
  return boot;
}

/** Test hook. */
export function __resetBootstrapForTests(): void {
  boot = null;
}

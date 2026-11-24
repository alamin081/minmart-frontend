/**
 * ============================================================
 * Session helpers (B6)
 * ============================================================
 * Nothing in this file writes a token anywhere. The access token lives in
 * the Zustand store (memory); the refresh token only in the HttpOnly
 * mm_rt cookie.
 *
 * The pre-B6 client persisted both tokens under APP_CONFIG.TOKEN_STORAGE_KEY.
 * That key is read once at boot to migrate a session that has no cookie
 * yet (06 §4), and removed on every outcome except a network error.
 */

import { APP_CONFIG } from '@/config/constants';
import { useAuthStore } from '@/stores/auth.store';
import { getQueryClient } from '@/lib/query/query-client';
import { broadcastAuthEvent } from './cross-tab';

/** Public catalog query roots safe to retain across sign-out; all other queries are purged. */
const PUBLIC_QUERY_ROOTS = new Set([
  'homepage-layouts',
  'promo-banners',
  'categories',
  'collections',
  'products',
  'product-display',
  'brands',
  'tags',
  'search',
]);

/** The refresh token a pre-B6 build left in localStorage, if any. Read-only. */
export function readLegacyRefreshToken(): string | null {
  try {
    if (typeof window === 'undefined') return null;
    const raw = localStorage.getItem(APP_CONFIG.TOKEN_STORAGE_KEY);
    if (!raw) return null;
    const token = JSON.parse(raw)?.state?.refresh_token;
    return typeof token === 'string' && token !== '' ? token : null;
  } catch {
    return null;
  }
}

/** Delete the pre-B6 key (and with it any token it held). */
export function removeLegacyAuthStorage(): void {
  try {
    if (typeof window !== 'undefined') localStorage.removeItem(APP_CONFIG.TOKEN_STORAGE_KEY);
  } catch {
    /* storage unavailable — nothing to remove */
  }
}

/**
 * End the session in this tab and every other tab. Does NOT call the
 * server — callers that end a session on purpose (logout) do that first.
 */
export function endSessionLocally(): void {
  useAuthStore.getState().logout();
  removeLegacyAuthStorage();
  // Purge authenticated / user-specific queries so a subsequent user never sees prior account data.
  if (typeof window !== 'undefined') {
    getQueryClient().removeQueries({
      predicate: (query) => {
        const root = query.queryKey[0];
        return typeof root !== 'string' || !PUBLIC_QUERY_ROOTS.has(root);
      },
    });
  }
  broadcastAuthEvent({ type: 'logged-out' });
}

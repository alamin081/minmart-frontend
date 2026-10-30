/**
 * ============================================================
 * CSRF — double-submit token (B3 server, B6 client)
 * ============================================================
 * The server sets `mm_csrf` (readable, not HttpOnly) next to the HttpOnly
 * `mm_rt` refresh cookie, and rotates it on every refresh. A request that
 * uses the cookie as its credential must echo it in X-CSRF-Token. Read it
 * right before each such request — never cache it.
 */

import { APP_CONFIG } from '@/config/constants';

export function readCsrfToken(): string | null {
  if (typeof document === 'undefined') return null;
  const prefix = `${APP_CONFIG.CSRF_COOKIE}=`;
  for (const part of document.cookie.split(';')) {
    const item = part.trim();
    if (item.startsWith(prefix)) {
      const value = item.slice(prefix.length);
      try {
        return decodeURIComponent(value) || null;
      } catch {
        return value || null;
      }
    }
  }
  return null;
}

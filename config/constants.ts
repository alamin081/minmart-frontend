/**
 * ============================================================
 * App Constants — Global application constants
 * ============================================================
 */

export const APP_CONFIG = {
  APP_NAME: 'MinMart',
  APP_TAGLINE: 'Your Online Grocery Store',
  CURRENCY: '৳',
  CURRENCY_CODE: 'BDT',
  DEFAULT_LOCALE: 'en-BD',
  PAGINATION_DEFAULT_LIMIT: 20,
  PAGINATION_MAX_LIMIT: 100,
  /**
   * B6: the PRE-B6 persisted key. It held access + refresh tokens; it is
   * read once on boot to migrate the session to the HttpOnly cookie, then
   * removed. Never written again.
   */
  TOKEN_STORAGE_KEY: 'minmart-auth',
  /** B6: persisted UI state only — the user profile, never a token. */
  AUTH_STORAGE_KEY: 'minmart-auth-v2',
  /** B6: cross-tab coordination (Web Locks + BroadcastChannel). */
  AUTH_REFRESH_LOCK: 'minmart-auth-refresh',
  AUTH_CHANNEL: 'minmart-auth',
  /** B3 double-submit CSRF: readable cookie echoed in this header. */
  CSRF_COOKIE: 'mm_csrf',
  CSRF_HEADER: 'X-CSRF-Token',
  SEARCH_DEBOUNCE_MS: 300,
  TOAST_DURATION_MS: 5000,
  API_TIMEOUT_MS: 15_000,
  WHATSAPP_NUMBER: '8801755081727', // WhatsApp number for direct orders
  ORDER_CALL_NUMBER: '01755081727', // Hotline/phone number for direct call orders
} as const;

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
  TOKEN_STORAGE_KEY: 'minmart-auth',
  SEARCH_DEBOUNCE_MS: 300,
  TOAST_DURATION_MS: 5000,
  API_TIMEOUT_MS: 15_000,
} as const;

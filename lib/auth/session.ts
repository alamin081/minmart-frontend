/**
 * ============================================================
 * Session Manager — Token/session utilities
 * ============================================================
 */

import { APP_CONFIG } from '@/config/constants';

export function getStoredAuth() {
  try {
    if (typeof window === 'undefined') return null;
    const raw = localStorage.getItem(APP_CONFIG.TOKEN_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed?.state || null;
  } catch {
    return null;
  }
}

export function updateStoredTokens(access_token: string, refresh_token?: string) {
  try {
    if (typeof window === 'undefined') return;
    const raw = localStorage.getItem(APP_CONFIG.TOKEN_STORAGE_KEY);
    if (!raw) return;
    const parsed = JSON.parse(raw);
    if (parsed?.state) {
      parsed.state.access_token = access_token;
      if (refresh_token) parsed.state.refresh_token = refresh_token;
      localStorage.setItem(APP_CONFIG.TOKEN_STORAGE_KEY, JSON.stringify(parsed));
    }
  } catch { /* silent */ }
}

export function clearStoredAuth() {
  try {
    if (typeof window === 'undefined') return;
    const raw = localStorage.getItem(APP_CONFIG.TOKEN_STORAGE_KEY);
    if (!raw) return;
    const parsed = JSON.parse(raw);
    if (parsed?.state) {
      parsed.state = {
        user: null,
        access_token: null,
        refresh_token: null,
        isAuthenticated: false,
      };
      localStorage.setItem(APP_CONFIG.TOKEN_STORAGE_KEY, JSON.stringify(parsed));
    }
  } catch { /* silent */ }
}

export function isSessionValid(): boolean {
  const auth = getStoredAuth();
  return !!(auth?.isAuthenticated && auth?.access_token);
}

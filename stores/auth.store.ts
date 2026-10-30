/**
 * ============================================================
 * MinMart Auth Store — Zustand
 * ============================================================
 *
 * B6 (06 §3.1): the access token lives in memory only and dies with the
 * tab; the refresh token is never visible to JavaScript (HttpOnly mm_rt
 * cookie). Only `user` is persisted, so the header can render the right
 * chrome during the boot refresh — it is NOT proof of authentication;
 * `status` is.
 *
 * Persisted under a new key (AUTH_STORAGE_KEY). The pre-B6 key, which
 * held both tokens, is read once by lib/auth/session.ts to migrate the
 * session to the cookie and then removed.
 * ============================================================
 */

'use client';

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { AuthUser, AuthState, AuthActions, AuthStatus, UserRole } from '@/types/auth.types';
import { APP_CONFIG } from '@/config/constants';

// Re-export for backward compatibility
export type { AuthUser, UserRole };

// Role → Dashboard Route Map (re-exported from config/navigation for backward compat)
export { ROLE_DASHBOARD_MAP } from '@/config/navigation';

const withStatus = (status: AuthStatus) => ({ status, isAuthenticated: status === 'authenticated' });

export const useAuthStore = create<AuthState & AuthActions>()(
  persist(
    (set) => ({
      // State
      user: null,
      access_token: null,
      ...withStatus('initializing'),

      // Actions
      setUser: (user) => set({ user }),

      setAccessToken: (access_token) => set({ access_token, ...withStatus('authenticated') }),

      setStatus: (status) => set(withStatus(status)),

      login: (user, access_token) => set({ user, access_token, ...withStatus('authenticated') }),

      logout: () => set({ user: null, access_token: null, ...withStatus('anonymous') }),
    }),
    {
      name: APP_CONFIG.AUTH_STORAGE_KEY,
      version: 1,
      storage: createJSONStorage(() => localStorage),
      // Never a token: only the profile used to render chrome while booting.
      partialize: (state) => ({ user: state.user }),
    },
  ),
);

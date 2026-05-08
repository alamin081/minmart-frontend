/**
 * ============================================================
 * MinMart Auth Store — Zustand + localStorage Persistence
 * ============================================================
 */

'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { AuthUser, AuthState, AuthActions, UserRole } from '@/types/auth.types';
import { APP_CONFIG } from '@/config/constants';

// Re-export for backward compatibility
export type { AuthUser, UserRole };

// Role → Dashboard Route Map (re-exported from config/navigation for backward compat)
export { ROLE_DASHBOARD_MAP } from '@/config/navigation';

// ──────────────────────────────────────────────
// Store
// ──────────────────────────────────────────────

export const useAuthStore = create<AuthState & AuthActions>()(
  persist(
    (set) => ({
      // State
      user: null,
      access_token: null,
      refresh_token: null,
      isAuthenticated: false,

      // Actions
      setUser: (user) =>
        set({ user, isAuthenticated: true }),

      setTokens: (access_token, refresh_token) =>
        set({ access_token, refresh_token }),

      updateToken: (access_token) =>
        set({ access_token }),

      login: (user, access_token, refresh_token) =>
        set({
          user,
          access_token,
          refresh_token,
          isAuthenticated: true,
        }),

      logout: () =>
        set({
          user: null,
          access_token: null,
          refresh_token: null,
          isAuthenticated: false,
        }),
    }),
    {
      name: APP_CONFIG.TOKEN_STORAGE_KEY,
      partialize: (state) => ({
        user: state.user,
        access_token: state.access_token,
        refresh_token: state.refresh_token,
        isAuthenticated: state.isAuthenticated,
      }),
    },
  ),
);

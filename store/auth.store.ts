/**
 * ============================================================
 * MinMart Auth Store — Zustand + localStorage Persistence
 * ============================================================
 */

'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';

// ──────────────────────────────────────────────
// Types
// ──────────────────────────────────────────────

export type UserRole = 'SUPER_ADMIN' | 'ADMIN' | 'MANAGER' | 'DELIVERY_AGENT' | 'USER';

export interface AuthUser {
  id: number;
  role: UserRole;
  full_name: string;
  phone: string;
  email?: string;
}

interface AuthState {
  user: AuthUser | null;
  access_token: string | null;
  refresh_token: string | null;
  isAuthenticated: boolean;
}

interface AuthActions {
  setUser: (user: AuthUser) => void;
  setTokens: (access_token: string, refresh_token: string) => void;
  updateToken: (access_token: string) => void;
  logout: () => void;
  login: (user: AuthUser, access_token: string, refresh_token: string) => void;
}

// ──────────────────────────────────────────────
// Role → Dashboard Route Map
// ──────────────────────────────────────────────

export const ROLE_DASHBOARD_MAP: Record<UserRole, string> = {
  SUPER_ADMIN: '/dashboard/super-admin',
  ADMIN: '/dashboard/admin',
  MANAGER: '/dashboard/manager',
  DELIVERY_AGENT: '/dashboard/delivery',
  USER: '/',
};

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
      name: 'minmart-auth',
      partialize: (state) => ({
        user: state.user,
        access_token: state.access_token,
        refresh_token: state.refresh_token,
        isAuthenticated: state.isAuthenticated,
      }),
    },
  ),
);

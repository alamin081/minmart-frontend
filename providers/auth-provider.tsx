/**
 * ============================================================
 * Auth Provider — hydration-safe; starts the B6 boot refresh
 * ============================================================
 * - Renders children only after mount (persisted `user` differs between
 *   server HTML and the client).
 * - Starts bootstrapAuth() once: cookie refresh → /auth/me.
 * - Listens to other tabs: a refreshed token is shared, a logout in any
 *   tab signs this tab out too.
 * ============================================================
 */

'use client';

import { useEffect, useSyncExternalStore } from 'react';
import { useAuthStore } from '@/stores/auth.store';
import { bootstrapAuth } from '@/lib/auth/bootstrap';
import { onAuthEvent } from '@/lib/auth/cross-tab';
import { authApi } from '@/lib/api/auth.api';

interface AuthProviderProps {
  children: React.ReactNode;
}

const noopSubscribe = () => () => {};

export function AuthProvider({ children }: AuthProviderProps) {
  // false during SSR and the hydration pass, true on the client afterwards —
  // without a setState inside an effect.
  const hydrated = useSyncExternalStore(noopSubscribe, () => true, () => false);

  useEffect(() => {
    void bootstrapAuth();

    return onAuthEvent((event) => {
      const store = useAuthStore.getState();
      if (event.type === 'logged-out') {
        store.logout();
        return;
      }
      // token-refreshed: another tab rotated the shared cookie
      store.setAccessToken(event.access_token);
      if (!store.user) {
        authApi.me().then((user) => useAuthStore.getState().setUser(user)).catch(() => {});
      }
    });
  }, []);

  if (!hydrated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-blue-600" />
      </div>
    );
  }

  return <>{children}</>;
}

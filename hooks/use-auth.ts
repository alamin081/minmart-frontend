/**
 * ============================================================
 * useAuth Hook — Convenient auth state access
 * ============================================================
 */

'use client';

import { useAuthStore } from '@/stores/auth.store';
import { ROLE_DASHBOARD_MAP } from '@/config/navigation';

export function useAuth() {
  const store = useAuthStore();

  return {
    ...store,
    isAdmin: store.user?.role === 'ADMIN' || store.user?.role === 'SUPER_ADMIN',
    isSuperAdmin: store.user?.role === 'SUPER_ADMIN',
    isManager: store.user?.role === 'MANAGER',
    isDeliveryAgent: store.user?.role === 'DELIVERY_AGENT',
    isUser: store.user?.role === 'USER',
    dashboardRoute: store.user?.role ? ROLE_DASHBOARD_MAP[store.user.role] : '/',
  };
}

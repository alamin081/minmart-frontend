/**
 * ============================================================
 * useRole Hook — Role checking utilities
 * ============================================================
 */

'use client';

import { useAuthStore } from '@/stores/auth.store';
import { hasPermission, hasAnyPermission } from '@/config/permissions';
import type { Permission } from '@/config/permissions';
import type { UserRole } from '@/types/auth.types';

export function useRole() {
  const { user } = useAuthStore();

  return {
    role: user?.role || null,
    
    hasRole: (role: UserRole): boolean => user?.role === role,
    
    hasAnyRole: (roles: UserRole[]): boolean =>
      user?.role ? roles.includes(user.role) : false,

    can: (permission: Permission): boolean =>
      user?.role ? hasPermission(user.role, permission) : false,

    canAny: (permissions: Permission[]): boolean =>
      user?.role ? hasAnyPermission(user.role, permissions) : false,
  };
}

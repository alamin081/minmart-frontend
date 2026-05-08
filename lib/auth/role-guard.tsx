/**
 * ============================================================
 * Role Guard — Protects routes by user role
 * ============================================================
 * Usage:
 *   <RoleGuard allowedRoles={['ADMIN', 'SUPER_ADMIN']}>
 *     {children}
 *   </RoleGuard>
 * ============================================================
 */

'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/stores/auth.store';
import { ROUTES } from '@/config/routes';
import type { UserRole } from '@/types/auth.types';

interface RoleGuardProps {
  children: React.ReactNode;
  allowedRoles: UserRole[];
  fallbackUrl?: string;
}

export function RoleGuard({
  children,
  allowedRoles,
  fallbackUrl = ROUTES.UNAUTHORIZED,
}: RoleGuardProps) {
  const router = useRouter();
  const { user, isAuthenticated } = useAuthStore();
  const [authorized, setAuthorized] = useState(false);

  useEffect(() => {
    if (!isAuthenticated || !user) {
      router.replace(ROUTES.LOGIN);
      return;
    }

    if (!allowedRoles.includes(user.role)) {
      router.replace(fallbackUrl);
      return;
    }

    setAuthorized(true);
  }, [isAuthenticated, user, allowedRoles, router, fallbackUrl]);

  if (!authorized) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-600" />
      </div>
    );
  }

  return <>{children}</>;
}

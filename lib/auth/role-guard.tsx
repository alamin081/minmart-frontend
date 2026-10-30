/**
 * ============================================================
 * Role Guard — Protects routes by user role
 * ============================================================
 * Usage:
 *   <RoleGuard allowedRoles={['ADMIN', 'SUPER_ADMIN']}>
 *     {children}
 *   </RoleGuard>
 *
 * B6: waits for a settled status (see AuthGuard). The role shown here is
 * only a UX gate — the server enforces roles on every request.
 * ============================================================
 */

'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/stores/auth.store';
import { ROUTES } from '@/config/routes';
import type { UserRole } from '@/types/auth.types';
import { AuthLoader, AuthUnavailable } from './auth-guard';

interface RoleGuardProps {
  children: React.ReactNode;
  allowedRoles: UserRole[];
  fallbackUrl?: string;
}

export function RoleGuard({ children, allowedRoles, fallbackUrl = ROUTES.UNAUTHORIZED }: RoleGuardProps) {
  const router = useRouter();
  const status = useAuthStore((s) => s.status);
  const user = useAuthStore((s) => s.user);
  const allowed = !!user && allowedRoles.includes(user.role);

  useEffect(() => {
    if (status === 'anonymous') {
      router.replace(ROUTES.LOGIN);
    } else if (status === 'authenticated' && user && !allowed) {
      router.replace(fallbackUrl);
    }
  }, [status, user, allowed, router, fallbackUrl]);

  if (status === 'authenticated' && allowed) return <>{children}</>;
  if (status === 'unavailable') return <AuthUnavailable />;
  return <AuthLoader />;
}

/**
 * ============================================================
 * Auth Guard — Protects routes requiring authentication
 * ============================================================
 * Usage: Wrap any page/layout that requires login
 *   <AuthGuard>{children}</AuthGuard>
 * ============================================================
 */

'use client';

import { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { useAuthStore } from '@/stores/auth.store';
import { ROUTES } from '@/config/routes';

interface AuthGuardProps {
  children: React.ReactNode;
  fallbackUrl?: string;
}

export function AuthGuard({ children, fallbackUrl = ROUTES.LOGIN }: AuthGuardProps) {
  const router = useRouter();
  const pathname = usePathname();
  const { isAuthenticated, access_token } = useAuthStore();
  const [checked, setChecked] = useState(false);

  useEffect(() => {
    if (!isAuthenticated || !access_token) {
      const redirectParam = pathname ? `?redirect=${encodeURIComponent(pathname)}` : '';
      router.replace(`${fallbackUrl}${redirectParam}`);
    } else {
      setChecked(true);
    }
  }, [isAuthenticated, access_token, router, fallbackUrl, pathname]);

  if (!checked) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-600" />
      </div>
    );
  }

  return <>{children}</>;
}

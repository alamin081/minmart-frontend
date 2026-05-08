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
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/auth.store';

interface AuthGuardProps {
  children: React.ReactNode;
}

export function AuthGuard({ children }: AuthGuardProps) {
  const router = useRouter();
  const { isAuthenticated, access_token } = useAuthStore();
  const [checked, setChecked] = useState(false);

  useEffect(() => {
    if (!isAuthenticated || !access_token) {
      router.replace('/login');
    } else {
      setChecked(true);
    }
  }, [isAuthenticated, access_token, router]);

  if (!checked) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-600" />
      </div>
    );
  }

  return <>{children}</>;
}

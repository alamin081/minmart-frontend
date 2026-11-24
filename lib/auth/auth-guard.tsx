/**
 * ============================================================
 * Auth Guard — Protects routes requiring authentication
 * ============================================================
 * Usage: Wrap any page/layout that requires login
 *   <AuthGuard>{children}</AuthGuard>
 *
 * B6 (GAP-14): decides only on a SETTLED status. While the boot refresh
 * runs ('initializing') it shows a loader; if the server could not be
 * reached ('unavailable') it offers "try again". It redirects to login
 * only for 'anonymous' — never on a reload of a signed-in tab.
 * ============================================================
 */

'use client';

import { useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { useAuthStore } from '@/stores/auth.store';
import { ROUTES } from '@/config/routes';
import { bootstrapAuth } from './bootstrap';

interface AuthGuardProps {
  children: React.ReactNode;
  fallbackUrl?: string;
}

export function AuthLoader() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50" role="status" aria-label="Loading">
      <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-600" />
    </div>
  );
}

/** Shown when the session could not be checked (network, rate limit). Not a logout. */
export function AuthUnavailable() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
      <div className="bg-white rounded-xl shadow-sm border p-6 max-w-sm text-center">
        <p className="text-gray-800 font-medium">We couldn&apos;t confirm your session.</p>
        <p className="text-sm text-gray-500 mt-1">Check your connection and try again — you have not been signed out.</p>
        <button
          type="button"
          onClick={() => void bootstrapAuth(true)}
          className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700"
        >
          Try again
        </button>
      </div>
    </div>
  );
}

export function AuthGuard({ children, fallbackUrl = ROUTES.LOGIN }: AuthGuardProps) {
  const router = useRouter();
  const pathname = usePathname();
  const status = useAuthStore((s) => s.status);

  useEffect(() => {
    if (status === 'anonymous') {
      const redirectParam = pathname ? `?redirect=${encodeURIComponent(pathname)}` : '';
      router.replace(`${fallbackUrl}${redirectParam}`);
    }
  }, [status, router, fallbackUrl, pathname]);

  if (status === 'authenticated') return <>{children}</>;
  if (status === 'unavailable') return <AuthUnavailable />;
  return <AuthLoader />;
}

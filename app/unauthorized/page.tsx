'use client';

import Link from 'next/link';
import { useAuth } from '@/hooks/use-auth';
import { ROUTES } from '@/config/routes';

export default function UnauthorizedPage() {
  const { isAuthenticated, dashboardRoute } = useAuth();

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
      <div className="text-center max-w-md">
        <div className="text-7xl mb-6">🚫</div>
        <h1 className="text-3xl font-bold text-gray-800 mb-2">Access Denied</h1>
        <p className="text-gray-500 mb-8">
          You do not have permission to access this page.
        </p>
        <div className="flex gap-4 justify-center">
          {isAuthenticated ? (
            <Link href={dashboardRoute}
              className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium">
              Go to Dashboard
            </Link>
          ) : (
            <Link href={ROUTES.LOGIN}
              className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium">
              Sign In
            </Link>
          )}
          <Link href={ROUTES.HOME}
            className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-100 transition-colors font-medium">
            Go Home
          </Link>
        </div>
      </div>
    </div>
  );
}

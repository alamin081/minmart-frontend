/**
 * ============================================================
 * Dashboard Header — Top bar with user actions
 * ============================================================
 */

'use client';

import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/stores/auth.store';
import { useUIStore } from '@/stores/ui.store';
import { ROUTES } from '@/config/routes';
import { ROLE_LABELS } from '@/constants/roles';

export function DashboardHeader() {
  const router = useRouter();
  const { user, logout } = useAuthStore();
  const { toggleSidebarCollapse } = useUIStore();

  const handleLogout = () => {
    logout();
    router.push(ROUTES.LOGIN);
  };

  return (
    <header className="h-16 bg-white shadow-sm flex items-center px-6 lg:px-8 justify-between border-b border-gray-200">
      <div className="flex items-center gap-4">
        {/* Mobile menu button */}
        <button
          onClick={toggleSidebarCollapse}
          className="lg:hidden p-2 rounded-lg hover:bg-gray-100 transition-colors"
          aria-label="Toggle menu"
        >
          ☰
        </button>
        <h2 className="text-lg font-semibold text-gray-700">Dashboard</h2>
      </div>

      <div className="flex items-center gap-4">
        <div className="hidden sm:flex flex-col items-end">
          <span className="text-sm font-medium text-gray-700">{user?.full_name}</span>
          <span className="text-xs text-gray-500">
            {user?.role ? ROLE_LABELS[user.role] : ''}
          </span>
        </div>

        <button
          onClick={handleLogout}
          className="px-4 py-2 text-sm bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors"
        >
          Logout
        </button>
      </div>
    </header>
  );
}

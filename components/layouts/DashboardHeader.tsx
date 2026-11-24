/**
 * ============================================================
 * Dashboard Header — Top bar with user actions
 * Includes hamburger menu button for mobile sidebar toggle
 * ============================================================
 */

'use client';

import { useRouter } from 'next/navigation';
import { toast } from 'react-hot-toast';
import { useAuthStore } from '@/stores/auth.store';
import { signOut } from '@/lib/auth/sign-out';
import { useUIStore } from '@/stores/ui.store';
import { ROUTES } from '@/config/routes';
import { ROLE_LABELS } from '@/constants/roles';
import { Menu } from 'lucide-react';

export function DashboardHeader() {
  const router = useRouter();
  const { user } = useAuthStore();
  const { toggleMobileSidebar } = useUIStore();

  // B6: revoke on the server (and clear the cookie), then sign out every tab.
  const handleLogout = async () => {
    const { serverConfirmed } = await signOut();
    if (!serverConfirmed) {
      toast.error('Signed out here, but the server could not confirm. Use "Sign out of all devices" to be sure.');
    }
    router.push(ROUTES.LOGIN);
  };

  return (
    <header className="h-16 bg-white shadow-sm flex items-center px-4 sm:px-6 lg:px-8 justify-between border-b border-gray-200">
      <div className="flex items-center gap-3">
        {/* Mobile hamburger menu — visible only below lg breakpoint */}
        <button
          onClick={toggleMobileSidebar}
          className="lg:hidden p-2 rounded-lg hover:bg-gray-100 transition-colors text-gray-600"
          aria-label="Open sidebar menu"
        >
          <Menu size={22} />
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

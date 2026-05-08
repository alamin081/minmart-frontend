/**
 * ============================================================
 * Dashboard Sidebar — Role-based navigation sidebar
 * ============================================================
 */

'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuthStore } from '@/stores/auth.store';
import { useUIStore } from '@/stores/ui.store';
import { getNavigation } from '@/config/navigation';
import { ROLE_LABELS } from '@/constants/roles';
import type { UserRole } from '@/types/auth.types';

export function DashboardSidebar() {
  const { user } = useAuthStore();
  const { sidebarCollapsed, toggleSidebarCollapse } = useUIStore();
  const pathname = usePathname();
  const navGroups = getNavigation(user?.role as UserRole);

  return (
    <>
      {/* Mobile overlay */}
      <div className="hidden" />

      {/* Sidebar */}
      <aside
        className={`${
          sidebarCollapsed ? 'w-20' : 'w-64'
        } bg-gray-900 text-white flex-col hidden lg:flex transition-all duration-300`}
      >
        {/* Brand */}
        <div className="p-6 border-b border-gray-700 flex items-center justify-between">
          {!sidebarCollapsed && (
            <div>
              <h1 className="text-2xl font-bold">
                <span className="text-blue-400">MIN</span>
                <span className="text-red-400">MART</span>
              </h1>
              <p className="text-xs text-gray-400 mt-1">
                {user?.role ? ROLE_LABELS[user.role] : 'Dashboard'}
              </p>
            </div>
          )}
          <button
            onClick={toggleSidebarCollapse}
            className="text-gray-400 hover:text-white p-1 rounded transition-colors"
            aria-label="Toggle sidebar"
          >
            {sidebarCollapsed ? '→' : '←'}
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-4 space-y-6 overflow-y-auto">
          {navGroups.map((group, idx) => (
            <div key={idx}>
              {group.title && !sidebarCollapsed && (
                <p className="text-xs uppercase text-gray-500 font-semibold mb-2 px-4">
                  {group.title}
                </p>
              )}
              <div className="space-y-1">
                {group.items.map((item) => {
                  const isActive = pathname === item.href;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={`flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm transition-colors ${
                        isActive
                          ? 'bg-blue-600 text-white'
                          : 'text-gray-300 hover:bg-gray-800 hover:text-white'
                      }`}
                      title={sidebarCollapsed ? item.label : undefined}
                    >
                      <span className="text-lg">{item.icon}</span>
                      {!sidebarCollapsed && <span>{item.label}</span>}
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* User info */}
        {!sidebarCollapsed && (
          <div className="p-4 border-t border-gray-700">
            <div className="text-sm text-gray-300 truncate">
              👤 {user?.full_name}
            </div>
            <div className="text-xs text-gray-500 truncate mt-0.5">
              {user?.phone}
            </div>
          </div>
        )}
      </aside>
    </>
  );
}

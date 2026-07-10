/**
 * ============================================================
 * Dashboard Sidebar — Role-based navigation sidebar
 * Desktop: static collapsible sidebar
 * Mobile/Tablet: slide-in drawer with backdrop overlay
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
import { X } from 'lucide-react';

export function DashboardSidebar() {
  const { user } = useAuthStore();
  const { sidebarCollapsed, toggleSidebarCollapse, mobileSidebarOpen, closeMobileSidebar } = useUIStore();
  const pathname = usePathname();
  const navGroups = getNavigation(user?.role as UserRole);

  /** Close sidebar on mobile when a nav link is clicked */
  const handleNavClick = () => {
    // Only close on mobile (lg breakpoint = 1024px)
    if (typeof window !== 'undefined' && window.innerWidth < 1024) {
      closeMobileSidebar();
    }
  };

  /** Shared sidebar content rendered in both desktop and mobile */
  const sidebarContent = (
    <>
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
        {/* Desktop: collapse toggle | Mobile: close button */}
        <button
          onClick={() => {
            if (typeof window !== 'undefined' && window.innerWidth < 1024) {
              closeMobileSidebar();
            } else {
              toggleSidebarCollapse();
            }
          }}
          className="text-gray-400 hover:text-white p-1 rounded transition-colors"
          aria-label="Toggle sidebar"
        >
          {typeof window !== 'undefined' && window.innerWidth < 1024 ? (
            <X size={20} />
          ) : (
            sidebarCollapsed ? '→' : '←'
          )}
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
                    onClick={handleNavClick}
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
    </>
  );

  return (
    <>
      {/* ── Mobile backdrop overlay ── */}
      {mobileSidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={closeMobileSidebar}
          aria-hidden="true"
        />
      )}

      {/* ── Mobile slide-in drawer (< lg) ── */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-gray-900 text-white flex flex-col
          transform transition-transform duration-300 ease-in-out lg:hidden
          ${mobileSidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}
      >
        {sidebarContent}
      </aside>

      {/* ── Desktop static sidebar (>= lg) ── */}
      <aside
        className={`${
          sidebarCollapsed ? 'w-20' : 'w-64'
        } bg-gray-900 text-white flex-col hidden lg:flex transition-all duration-300 h-full`}
      >
        {sidebarContent}
      </aside>
    </>
  );
}

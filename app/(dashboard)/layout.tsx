/**
 * Dashboard Layout — Protected shell for all dashboard routes
 * Wraps children with AuthGuard + sidebar navigation
 */

'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AuthGuard } from '@/guards/AuthGuard';
import { useAuthStore } from '@/store/auth.store';

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <AuthGuard>
      <DashboardShell>{children}</DashboardShell>
    </AuthGuard>
  );
}

function DashboardShell({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { user, logout } = useAuthStore();

  const handleLogout = () => {
    logout();
    router.push('/login');
  };

  const navLinks = getNavLinks(user?.role);

  return (
    <div className="flex min-h-screen bg-gray-100">
      {/* Sidebar */}
      <aside className="w-64 bg-gray-900 text-white flex flex-col">
        <div className="p-6 border-b border-gray-700">
          <h1 className="text-2xl font-bold">
            <span className="text-blue-400">MIN</span>
            <span className="text-red-400">MART</span>
          </h1>
          <p className="text-xs text-gray-400 mt-1">{user?.role?.replace('_', ' ')}</p>
        </div>

        <nav className="flex-1 p-4 space-y-1">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="block px-4 py-2.5 rounded-lg text-sm hover:bg-gray-800 transition-colors"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="p-4 border-t border-gray-700">
          <div className="text-sm text-gray-300 mb-3 truncate">
            👤 {user?.full_name}
          </div>
          <button
            onClick={handleLogout}
            className="w-full px-4 py-2 text-sm bg-red-600 hover:bg-red-700 rounded-lg transition-colors"
          >
            Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col">
        <header className="h-16 bg-white shadow-sm flex items-center px-8 justify-between">
          <h2 className="text-lg font-semibold text-gray-700">Dashboard</h2>
          <span className="text-sm text-gray-500">{user?.phone}</span>
        </header>

        <main className="flex-1 p-8">
          {children}
        </main>
      </div>
    </div>
  );
}

// ──────────────────────────────────────────────
// Role-based navigation
// ──────────────────────────────────────────────

function getNavLinks(role?: string) {
  const common = [
    { href: '/dashboard/admin', label: '📊 Dashboard' },
  ];

  switch (role) {
    case 'SUPER_ADMIN':
      return [
        { href: '/dashboard/super-admin', label: '📊 Dashboard' },
        { href: '/dashboard/super-admin/users', label: '👥 Users' },
        { href: '/dashboard/super-admin/stores', label: '🏪 Stores' },
        { href: '/admin/products/create', label: '➕ Add Product' },
        { href: '/admin/products', label: '📦 Products' },
      ];
    case 'ADMIN':
      return [
        { href: '/dashboard/admin', label: '📊 Dashboard' },
        { href: '/admin/products', label: '📦 Products' },
        { href: '/admin/products/create', label: '➕ Add Product' },
        { href: '/dashboard/admin/orders', label: '📋 Orders' },
        { href: '/dashboard/admin/inventory', label: '📊 Inventory' },
      ];
    case 'MANAGER':
      return [
        { href: '/dashboard/manager', label: '📊 Dashboard' },
        { href: '/dashboard/manager/orders', label: '📋 Orders' },
        { href: '/dashboard/manager/inventory', label: '📊 Inventory' },
      ];
    case 'DELIVERY_AGENT':
      return [
        { href: '/dashboard/delivery', label: '📊 Dashboard' },
        { href: '/dashboard/delivery/assigned', label: '📦 My Deliveries' },
      ];
    default:
      return common;
  }
}

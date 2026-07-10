'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { StorefrontShell } from '@/components/layouts/StorefrontShell';
import { AuthGuard } from '@/lib/auth/auth-guard';
import { useAuthStore } from '@/stores/auth.store';
import { ROUTES } from '@/config/routes';

const PROFILE_NAV = [
  { href: ROUTES.PROFILE, label: '👤 Profile', exact: true },
  { href: ROUTES.PROFILE_ORDERS, label: '📋 Orders' },
  { href: ROUTES.PROFILE_WISHLIST, label: '❤️ Wishlist' },
  { href: ROUTES.PROFILE_ADDRESSES, label: '📍 Addresses' },
  { href: ROUTES.PROFILE_NOTIFICATIONS, label: '🔔 Notifications' },
  { href: ROUTES.PROFILE_SETTINGS, label: '⚙️ Settings' },
  { href: ROUTES.PROFILE_VERIFICATION, label: '🛡️ Verification' },
];

export default function ProfileLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { user } = useAuthStore();

  return (
    <StorefrontShell showCategoryBar={false}>
      <AuthGuard>
        <div className="max-w-6xl mx-auto p-6">
          <h1 className="text-3xl font-bold text-gray-800 mb-6">My Account</h1>
          <div className="flex gap-6">
            <aside className="w-64 hidden md:block">
              <div className="bg-white rounded-xl shadow-sm border p-4 space-y-1">
                {PROFILE_NAV.map((item) => {
                  const isActive = item.exact
                    ? pathname === item.href
                    : pathname.startsWith(item.href);
                  return (
                    <Link key={item.href} href={item.href}
                      className={`block px-4 py-2.5 rounded-lg text-sm transition-colors ${
                        isActive ? 'bg-blue-50 text-blue-700 font-medium' : 'text-gray-600 hover:bg-gray-50'
                      }`}>
                      {item.label}
                    </Link>
                  );
                })}
              </div>
            </aside>
            <main className="flex-1">{children}</main>
          </div>
        </div>
      </AuthGuard>
    </StorefrontShell>
  );
}

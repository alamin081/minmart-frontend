/**
 * ============================================================
 * Header — Site-wide navigation header
 * ============================================================
 */

'use client';

import Link from 'next/link';
import { useAuthStore } from '@/stores/auth.store';
import { useCartStore } from '@/stores/cart.store';
import { ROUTES } from '@/config/routes';
import { ROLE_DASHBOARD_MAP } from '@/config/navigation';

export function Header() {
  const { isAuthenticated, user, logout } = useAuthStore();
  const itemCount = useCartStore((s) => s.items.length);

  return (
    <header className="w-full h-16 flex items-center px-6 shadow-md bg-white fixed top-0 left-0 z-50">
      <Link href={ROUTES.HOME}>
        <h1 className="text-3xl md:text-4xl font-extrabold tracking-wide">
          <span className="text-blue-600">MIN</span>
          <span className="text-red-500">MART</span>
        </h1>
      </Link>

      <nav className="flex items-center flex-1 justify-between ml-8 text-black">
        <Link href={ROUTES.LOCATION}>
          <button className="flex items-center gap-1 px-3 py-2 border rounded-md hover:bg-gray-100">
            <span>Select Location</span>
          </button>
        </Link>

        <input
          type="text"
          placeholder="Search for products..."
          className="w-full max-w-xl px-4 py-2 border rounded-md outline-none focus:ring-2 focus:ring-green-500"
        />

        <div className="flex items-center gap-6">
          <Link href={ROUTES.CART} className="flex items-center gap-1 cursor-pointer font-medium relative">
            <span className="text-xl">🛒</span>
            <span>Cart</span>
            {itemCount > 0 && (
              <span className="absolute -top-2 -right-3 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                {itemCount}
              </span>
            )}
          </Link>

          {isAuthenticated && user ? (
            <div className="flex items-center gap-3">
              <Link
                href={user.role !== 'USER' ? ROLE_DASHBOARD_MAP[user.role] : ROUTES.PROFILE}
                className="font-medium hover:text-blue-600 transition-colors"
              >
                {user.full_name.split(' ')[0]}
              </Link>
              <button
                onClick={logout}
                className="text-sm text-red-500 hover:underline"
              >
                Logout
              </button>
            </div>
          ) : (
            <Link href={ROUTES.LOGIN} className="cursor-pointer font-medium hover:text-blue-600 transition-colors">
              Login
            </Link>
          )}
        </div>
      </nav>
    </header>
  );
}

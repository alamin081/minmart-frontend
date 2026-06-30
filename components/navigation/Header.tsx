/**
 * ============================================================
 * Header — Site-wide navigation header
 * ============================================================
 */

'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useAuthStore } from '@/stores/auth.store';
import { useCartStore } from '@/stores/cart.store';
import { useLocationStore } from '@/stores/location.store';
import { ROUTES } from '@/config/routes';
import { ROLE_DASHBOARD_MAP } from '@/config/navigation';
import LocationModal from '@/components/location/LocationModal';

export function Header() {
  const { isAuthenticated, user, logout } = useAuthStore();
  const itemCount = useCartStore((s) => s.items.length);
  const { is_location_set, area, district, city, is_serviceable } = useLocationStore();

  const [isModalOpen, setIsModalOpen] = useState(false);

  // Display label: truncate to 20 chars
  const locationLabel = (area || district || city || '').slice(0, 20);

  return (
    <>
      <header className="w-full h-16 flex items-center px-6 shadow-md bg-white fixed top-0 left-0 z-40">
        <Link href={ROUTES.HOME}>
          <h1 className="text-3xl md:text-4xl font-extrabold tracking-wide">
            <span className="text-blue-600">MIN</span>
            <span className="text-red-500">MART</span>
          </h1>
        </Link>

        <nav className="flex items-center flex-1 justify-between ml-8 text-black">

          {/* ── Location Button ── */}
          <button
            onClick={() => setIsModalOpen(true)}
            className={`flex items-center gap-1.5 px-3 py-2 border rounded-md transition-all hover:shadow-sm ${
              is_location_set
                ? 'border-green-400 bg-green-50 text-green-700 hover:bg-green-100'
                : 'border-pink-400 bg-white text-gray-700 hover:bg-pink-50'
            }`}
          >
            <span className="text-base">📍</span>
            {is_location_set && locationLabel ? (
              <span className="flex items-center gap-1.5 text-sm font-medium">
                {locationLabel}
                {is_serviceable && (
                  <span className="w-2 h-2 rounded-full bg-green-500 inline-block" title="Delivery available" />
                )}
                <span className="text-gray-400 text-xs">▾</span>
              </span>
            ) : (
              <span className="text-sm font-medium">Select Location</span>
            )}
          </button>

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

      {/* ── Location Modal ── */}
      <LocationModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
      />
    </>
  );
}

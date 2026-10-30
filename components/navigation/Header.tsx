/**
 * ============================================================
 * Header — Site-wide navigation header
 * Desktop: Single row — Logo | Location | Search | Cart | Auth
 * Mobile: Zepto-style multi-row:
 *   Row 1: Logo + Location + Cart + Login/Profile
 *   Row 2: Full-width search bar (always visible)
 * ============================================================
 */

'use client';

import { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { toast } from 'react-hot-toast';
import { useAuthStore } from '@/stores/auth.store';
import { signOut } from '@/lib/auth/sign-out';
import { useCartStore } from '@/stores/cart.store';
import { useLocationStore } from '@/stores/location.store';
import { ROUTES } from '@/config/routes';
import { ROLE_DASHBOARD_MAP } from '@/config/navigation';
import LocationModal from '@/components/location/LocationModal';
import { Search, MapPin, ChevronDown, User, ShoppingCart } from 'lucide-react';

export function Header() {
  const router = useRouter();
  const { isAuthenticated, user } = useAuthStore();

  // B6: revoke on the server (and clear the cookie), then sign out every tab.
  const handleLogout = async () => {
    const { serverConfirmed } = await signOut();
    if (!serverConfirmed) {
      toast.error('Signed out here, but the server could not confirm. Use "Sign out of all devices" to be sure.');
    }
    router.push(ROUTES.HOME);
  };
  const itemCount = useCartStore((s) => s.items.length);
  const { is_location_set, area, district, city, is_serviceable } = useLocationStore();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const searchInputRef = useRef<HTMLInputElement>(null);

  // Display label: truncate to 18 chars
  const locationLabel = (area || district || city || '').slice(0, 18);

  /** Submit search — navigate to /search?q=<query> */
  const handleSearchSubmit = () => {
    const trimmed = searchQuery.trim();
    if (!trimmed) return;
    router.push(`/search?q=${encodeURIComponent(trimmed)}`);
  };

  /** Handle Enter key press on search input */
  const handleSearchKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      handleSearchSubmit();
    }
  };

  return (
    <>
      {/* ════════════════════════════════════════════════════
       *  MOBILE HEADER (below md)
       *  Row 1: Logo + Location + Cart + Auth
       *  Row 2: Full-width search bar
       * ════════════════════════════════════════════════════ */}
      <header className="md:hidden fixed top-0 left-0 right-0 z-40 bg-white shadow-sm">
        {/* Row 1 */}
        <div className="flex items-center justify-between px-3 h-12">
          {/* Logo */}
          <Link href={ROUTES.HOME} className="flex-shrink-0">
            <h1 className="text-xl font-extrabold tracking-wide">
              <span className="text-blue-600">MIN</span>
              <span className="text-red-500">MART</span>
            </h1>
          </Link>

          {/* Location Button (compact) */}
          <button
            onClick={() => setIsModalOpen(true)}
            className={`flex items-center gap-1 px-2 py-1.5 rounded-lg transition-all text-xs font-semibold max-w-[140px] ${
              is_location_set
                ? 'text-green-700'
                : 'text-gray-600'
            }`}
          >
            <MapPin size={14} className={is_location_set ? 'text-green-500' : 'text-pink-500'} />
            <span className="truncate">
              {is_location_set && locationLabel ? locationLabel : 'Location'}
            </span>
            <ChevronDown size={12} className="text-gray-400 flex-shrink-0" />
          </button>

          {/* Right icons */}
          <div className="flex items-center gap-1">
            {/* Cart */}
            <Link
              href={ROUTES.CART}
              className="relative p-2 rounded-lg hover:bg-gray-50 transition-colors"
            >
              <ShoppingCart size={20} className="text-gray-700" />
              {itemCount > 0 && (
                <span className="absolute top-0.5 right-0.5 bg-red-500 text-white text-[9px] font-bold rounded-full w-4 h-4 flex items-center justify-center">
                  {itemCount}
                </span>
              )}
            </Link>

            {/* Auth */}
            {isAuthenticated && user ? (
              <Link
                href={user.role !== 'USER' ? ROLE_DASHBOARD_MAP[user.role] : ROUTES.PROFILE}
                className="p-2 rounded-lg hover:bg-gray-50 transition-colors"
              >
                <div className="w-6 h-6 rounded-full bg-blue-100 flex items-center justify-center">
                  <span className="text-[10px] font-bold text-blue-600">
                    {user.full_name.charAt(0).toUpperCase()}
                  </span>
                </div>
              </Link>
            ) : (
              <Link
                href={ROUTES.LOGIN}
                className="flex items-center gap-1 px-2 py-1.5 text-xs font-semibold text-gray-700 hover:text-blue-600 transition-colors"
              >
                <User size={16} />
                <span>Login</span>
              </Link>
            )}
          </div>
        </div>

        {/* Row 2: Search bar (always visible) */}
        <div className="px-3 pb-2.5">
          <div className="relative">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              ref={searchInputRef}
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={handleSearchKeyDown}
              placeholder="Search for products..."
              className="w-full pl-9 pr-3 py-2 bg-gray-100 rounded-lg text-sm outline-none focus:ring-2 focus:ring-green-400 focus:bg-white border border-transparent focus:border-green-300 transition-all placeholder:text-gray-400"
            />
          </div>
        </div>
      </header>

      {/* ════════════════════════════════════════════════════
       *  DESKTOP HEADER (md and above)
       *  Single row: Logo | Location | Search | Cart | Auth
       * ════════════════════════════════════════════════════ */}
      <header className="hidden md:flex w-full h-16 items-center px-6 shadow-md bg-white fixed top-0 left-0 z-40">
        <Link href={ROUTES.HOME}>
          <h1 className="text-3xl lg:text-4xl font-extrabold tracking-wide">
            <span className="text-blue-600">MIN</span>
            <span className="text-red-500">MART</span>
          </h1>
        </Link>

        <nav className="flex items-center flex-1 justify-between ml-8 text-black">
          {/* Location Button */}
          <button
            onClick={() => setIsModalOpen(true)}
            className="flex items-center gap-3 px-4 py-2 rounded-full bg-[#f4f5f8] hover:bg-gray-100 transition-colors flex-shrink-0"
          >
            <MapPin size={20} className="text-purple-700" />
            <div className="flex flex-col items-start text-left">
              <span className="text-[11px] text-gray-500 font-medium leading-tight">Deliver to</span>
              <span className="text-sm font-semibold text-gray-900 leading-tight">
                {is_location_set && locationLabel ? locationLabel : 'Select Location'}
              </span>
            </div>
            <ChevronDown size={16} className="text-gray-500 ml-1" />
          </button>

          {/* Search */}
          <div className="flex items-center flex-1 max-w-xl mx-4 relative">
            <Search size={20} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={handleSearchKeyDown}
              placeholder="Search for groceries, fruits, vegetables, snacks..."
              className="w-full pl-12 pr-6 py-2.5 bg-white border border-indigo-100 hover:border-indigo-200 focus:border-indigo-300 rounded-full outline-none focus:ring-4 focus:ring-indigo-50/50 text-sm transition-all text-gray-700 placeholder-gray-400"
            />
          </div>

          <div className="flex items-center gap-5">
            {/* Cart */}
            <Link href={ROUTES.CART} className="flex items-center gap-1.5 font-medium relative hover:text-blue-600 transition-colors">
              <ShoppingCart size={20} />
              <span>Cart</span>
              {itemCount > 0 && (
                <span className="absolute -top-2 -right-3 bg-red-500 text-white text-[10px] font-bold rounded-full w-5 h-5 flex items-center justify-center">
                  {itemCount}
                </span>
              )}
            </Link>

            {/* Auth */}
            {isAuthenticated && user ? (
              <div className="flex items-center gap-3">
                <Link
                  href={user.role !== 'USER' ? ROLE_DASHBOARD_MAP[user.role] : ROUTES.PROFILE}
                  className="font-medium hover:text-blue-600 transition-colors"
                >
                  {user.full_name.split(' ')[0]}
                </Link>
                <button
                  onClick={() => void handleLogout()}
                  className="text-sm text-red-500 hover:underline"
                >
                  Logout
                </button>
              </div>
            ) : (
              <Link href={ROUTES.LOGIN} className="font-medium hover:text-blue-600 transition-colors">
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

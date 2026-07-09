/**
 * ============================================================
 * FloatingCartButton — Zepto-style sticky cart pill (mobile only)
 * Shows at the bottom when cart has items.
 * Displays total items + total price + arrow to go to cart.
 * ============================================================
 */

'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useCartStore } from '@/stores/cart.store';
import { ROUTES } from '@/config/routes';
import { ShoppingCart, ChevronRight } from 'lucide-react';

export function FloatingCartButton() {
  const pathname = usePathname();
  const itemCount = useCartStore((s) => s.items.length);
  const getTotal = useCartStore((s) => s.getTotal);

  // Hide on cart and checkout pages (they have their own CTAs)
  if (itemCount === 0 || pathname === '/cart' || pathname === '/checkout') return null;

  return (
    <div className="md:hidden fixed bottom-4 left-3 right-3 z-50">
      <Link
        href={ROUTES.CART}
        className="flex items-center justify-between w-full px-4 py-3 bg-green-600 hover:bg-green-700 text-white rounded-2xl shadow-lg shadow-green-600/30 transition-all active:scale-[0.98]"
      >
        <div className="flex items-center gap-2.5">
          <div className="relative">
            <ShoppingCart size={20} />
            <span className="absolute -top-1.5 -right-1.5 bg-white text-green-700 text-[8px] font-extrabold rounded-full w-3.5 h-3.5 flex items-center justify-center">
              {itemCount}
            </span>
          </div>
          <div className="flex flex-col">
            <span className="text-xs font-bold leading-tight">
              {itemCount} item{itemCount > 1 ? 's' : ''}
            </span>
            <span className="text-[10px] text-green-100 leading-tight">
              ৳{getTotal().toLocaleString()}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-1 text-sm font-bold">
          View Cart
          <ChevronRight size={18} />
        </div>
      </Link>
    </div>
  );
}

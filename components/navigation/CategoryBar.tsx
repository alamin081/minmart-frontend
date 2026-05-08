/**
 * ============================================================
 * Category Bar — Horizontal category navigation
 * ============================================================
 */

import Link from 'next/link';
import { ROUTES } from '@/config/routes';

export function CategoryBar() {
  const categories = [
    'Cafe', 'Home', 'Toys', 'Fresh', 'Electronics', 'Mobiles', 'Beauty', 'Fashion'
  ];

  return (
    <div className="w-full h-12 flex items-center justify-center gap-6 px-4 bg-gray-100 text-black text-sm font-medium border-b border-pink-200 fixed top-16 left-0 z-40">
      <Link href={ROUTES.HOME}>
        <button className="px-3 py-1 bg-pink-500 text-white rounded-md hover:bg-pink-600 transition-colors">
          All
        </button>
      </Link>

      {categories.map(cat => (
        <Link key={cat} href={`${ROUTES.CATEGORIES}/${cat.toLowerCase()}`}>
          <button className="px-3 py-1 rounded-md hover:bg-pink-100 transition-colors">
            {cat}
          </button>
        </Link>
      ))}
    </div>
  );
}

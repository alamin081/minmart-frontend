/**
 * ============================================================
 * Category Bar — Horizontal category navigation
 * ============================================================
 */

'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { ROUTES } from '@/config/routes';
import { useCategories } from '@/modules/catalog/hooks';

export function CategoryBar() {
  const params = useParams();
  const activeSlug = params?.slug as string | undefined;

  const { data: categories = [], isLoading } = useCategories();

  // Filter to root level categories only for the main navigation bar
  const rootCategories = categories.filter((c: any) => !c.parent && c.is_active !== false);

  return (
    <div className="w-full h-12 flex items-center justify-center gap-4 px-4 bg-white text-black text-sm font-medium border-b border-gray-100 shadow-sm fixed top-16 left-0 z-40 overflow-x-auto scrollbar-none">
      <Link href={ROUTES.HOME}>
        <button
          className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all ${
            !activeSlug
              ? 'bg-pink-500 text-white shadow-sm'
              : 'text-gray-600 hover:bg-pink-50 hover:text-pink-600'
          }`}
        >
          All
        </button>
      </Link>

      {isLoading ? (
        // Skeleton loader
        Array.from({ length: 6 }).map((_, idx) => (
          <div
            key={idx}
            className="w-16 h-7 bg-gray-100 rounded-full animate-pulse"
          />
        ))
      ) : (
        rootCategories.map((cat: any) => {
          const isActive = activeSlug === cat.slug;
          return (
            <Link key={cat.id} href={`${ROUTES.CATEGORIES}/${cat.slug}`}>
              <button
                className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all whitespace-nowrap ${
                  isActive
                    ? 'bg-pink-500 text-white shadow-sm'
                    : 'text-gray-600 hover:bg-pink-50 hover:text-pink-600'
                }`}
              >
                {cat.name}
              </button>
            </Link>
          );
        })
      )}
    </div>
  );
}

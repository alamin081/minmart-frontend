'use client';

import { useRouter } from 'next/navigation';
import { useCategoryTree } from '@/hooks/useCategoryTree';
import type { Category } from '@/types/product.types';

export function CategoryIconsRow() {
  const router = useRouter();
  const { data: categories = [], isLoading } = useCategoryTree();

  // Filter root categories that are active, have products, and are marked for homepage (if field exists)
  const homeCategories = (categories as Category[]).filter((cat) => {
    const hasProducts = (cat.productCount ?? 0) > 0;
    const showOnHome = (cat as any).show_in_homepage !== false; // Include if true or not explicitly false
    return cat.is_active !== false && hasProducts && showOnHome;
  });

  if (isLoading) {
    return (
      <div className="flex gap-4 overflow-x-auto py-4 scrollbar-hide">
        {Array.from({ length: 8 }).map((_, idx) => (
          <div key={idx} className="flex flex-col items-center gap-2 flex-shrink-0 animate-pulse">
            <div className="w-16 h-16 rounded-full bg-gray-100" />
            <div className="w-12 h-3 bg-gray-100 rounded" />
          </div>
        ))}
      </div>
    );
  }

  if (homeCategories.length === 0) return null;

  return (
    <section className="py-4">
      <h2 className="text-base font-bold text-gray-900 mb-3 px-1">Shop by Category</h2>
      <div className="flex gap-4 overflow-x-auto pb-2 scrollbar-hide snap-x">
        {homeCategories.map((cat) => {
          const firstLetter = cat.name.trim().charAt(0).toUpperCase();
          return (
            <button
              key={cat.id}
              onClick={() => router.push(`/categories/${cat.slug}`)}
              className="flex flex-col items-center gap-2 flex-shrink-0 text-center snap-start group cursor-pointer focus:outline-none"
            >
              {/* Icon Container */}
              <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full flex items-center justify-center border border-gray-100 bg-gray-50 shadow-sm transition-all duration-300 group-hover:scale-105 group-hover:shadow-md group-hover:border-pink-200 overflow-hidden relative">
                {cat.image_url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={cat.image_url}
                    alt={cat.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full bg-gradient-to-br from-pink-500 to-rose-400 flex items-center justify-center text-white text-xl sm:text-2xl font-black">
                    {firstLetter}
                  </div>
                )}
                {/* Product Count Badge */}
                <span className="absolute -bottom-1 right-1 bg-gray-900 text-[9px] text-white font-extrabold px-1.5 py-0.5 rounded-full border border-white">
                  {cat.productCount}
                </span>
              </div>
              {/* Label */}
              <span className="text-xs font-bold text-gray-700 group-hover:text-pink-600 transition-colors w-16 sm:w-20 truncate">
                {cat.name}
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}

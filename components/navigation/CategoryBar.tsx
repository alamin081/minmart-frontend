/**
 * ============================================================
 * Category Bar — Horizontal L1 category navigation
 * Route-based: "All" → homepage, L1 categories → /categories/[slug]
 * Active state determined by current pathname
 * Mobile: positioned below 2-row header (~94px)
 * Desktop: positioned below single-row header (64px)
 * ============================================================
 */

'use client';

import { useRef } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { useCategoryTree } from '@/hooks/useCategoryTree';
import type { Category } from '@/types/product.types';
import * as LucideIcons from 'lucide-react';

function DynamicIcon({ name, className, size = 13 }: { name: string; className?: string; size?: number }) {
  const pascalName = name
    .replace(/(^\w|-\w)/g, (match) => match.replace('-', '').toUpperCase());
  const IconComponent = (LucideIcons as any)[pascalName] || (LucideIcons as any)[name];
  if (!IconComponent) return null;
  return <IconComponent className={className} size={size} />;
}

export function CategoryBar() {
  const router = useRouter();
  const pathname = usePathname();
  const { data: categories = [], isLoading } = useCategoryTree();
  const scrollRef = useRef<HTMLDivElement>(null);

  // Tree API returns L1 roots at top level — filter by active + visible in menu
  const rootCategories = (categories as Category[]).filter(
    (c) => c.is_active !== false && c.show_in_menu !== false
  );

  // Determine active state from URL
  const isHomePage = pathname === '/';
  const currentSlug = pathname.startsWith('/categories/')
    ? pathname.split('/categories/')[1]?.split('?')[0]
    : null;

  const handleAllClick = () => {
    router.push('/');
  };

  const handleCategoryClick = (cat: Category) => {
    router.push(`/categories/${cat.slug}`);
  };

  return (
    <div
      ref={scrollRef}
      className="w-full h-12 flex items-center gap-2 px-3 md:px-4 bg-white text-sm font-medium border-b border-gray-100 shadow-sm fixed top-[94px] md:top-16 left-0 z-40 overflow-x-auto scrollbar-hide"
    >
      <div className="max-w-[1440px] mx-auto flex items-center gap-1.5 md:gap-2 w-full md:justify-center">
        {/* All button */}
        <button
          onClick={handleAllClick}
          className={`flex-shrink-0 px-3 md:px-4 py-1.5 rounded-full text-xs font-bold transition-all whitespace-nowrap ${
            isHomePage
              ? 'bg-pink-500 text-white shadow-sm'
              : 'text-gray-600 hover:bg-pink-50 hover:text-pink-600'
          }`}
        >
          All
        </button>

        {isLoading ? (
          Array.from({ length: 6 }).map((_, idx) => (
            <div key={idx} className="w-16 h-7 bg-gray-100 rounded-full animate-pulse flex-shrink-0" />
          ))
        ) : (
          rootCategories.map((cat) => {
            const isActive = currentSlug === cat.slug;
            const isEmpty = cat.productCount === 0;
            const iconImg = cat.images?.find((img) => img.imageType === 'icon')?.imageUrl;

            return (
              <button
                key={cat.id}
                onClick={() => !isEmpty && handleCategoryClick(cat)}
                disabled={isEmpty}
                className={`flex items-center gap-1.5 flex-shrink-0 px-3 md:px-4 py-1.5 rounded-full text-xs font-bold transition-all whitespace-nowrap ${
                  isEmpty
                    ? 'text-gray-300 bg-gray-50 opacity-50 cursor-not-allowed pointer-events-none'
                    : isActive
                    ? 'bg-pink-500 text-white shadow-sm'
                    : 'text-gray-600 hover:bg-pink-50 hover:text-pink-600'
                }`}
                title={isEmpty ? 'No products available' : undefined}
              >
                {iconImg ? (
                  <img src={iconImg} alt="" className="w-3.5 h-3.5 object-contain shrink-0" />
                ) : cat.icon ? (
                  <DynamicIcon name={cat.icon} className="shrink-0" size={13} />
                ) : null}
                <span>{cat.name}</span>
              </button>
            );
          })
        )}
      </div>
    </div>
  );
}

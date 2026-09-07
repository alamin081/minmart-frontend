/**
 * CategoryIconsRow — Zepto-inspired category navigation strip.
 * Clean, minimal, fast grocery-app design with MinMart identity.
 */
'use client';

import { memo, useMemo, useRef, useCallback, useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useCategoryTree } from '@/hooks/useCategoryTree';
import { ChevronRight } from 'lucide-react';
import type { Category } from '@/types/product.types';

/* ─── Helpers ──────────────────────────────────────────────── */

function flattenCategories(nodes: Category[]): Category[] {
  const result: Category[] = [];
  const walk = (list: Category[]) => {
    for (const cat of list) {
      result.push(cat);
      if (cat.children && cat.children.length > 0) walk(cat.children);
    }
  };
  walk(nodes);
  return result;
}

const API_BASE = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:3000/api/v1';

function getCategoryImage(cat: Category): string | null {
  if (cat.images && Array.isArray(cat.images)) {
    const thumb = cat.images.find(
      (img: any) => img.imageType === 'thumbnail' && (img.id || img.imageUrl),
    );
    if (thumb) return thumb.id ? `${API_BASE}/categories/${cat.id}/images/${thumb.id}/raw` : thumb.imageUrl;
    const icon = cat.images.find(
      (img: any) => img.imageType === 'icon' && (img.id || img.imageUrl),
    );
    if (icon) return icon.id ? `${API_BASE}/categories/${cat.id}/images/${icon.id}/raw` : icon.imageUrl;
  }
  if (cat.image_url) return cat.image_url;
  return null;
}

/* ─── Skeleton ─────────────────────────────────────────────── */

function CategorySkeleton() {
  return (
    <div className="flex gap-3 overflow-hidden py-3 px-4 sm:px-5">
      {Array.from({ length: 12 }).map((_, i) => (
        <div key={i} className="flex-shrink-0 w-[100px] sm:w-[120px] lg:w-[130px] animate-pulse">
          <div className="rounded-xl overflow-hidden" style={{ backgroundColor: '#f2f2f2' }}>
            <div className="h-[88px] sm:h-[100px] lg:h-[108px]" />
          </div>
          <div className="mt-2 space-y-1 px-1">
            <div className="h-3 rounded-full w-4/5 mx-auto" style={{ backgroundColor: '#e5e5e5' }} />
            <div className="h-3 rounded-full w-3/5 mx-auto" style={{ backgroundColor: '#e5e5e5' }} />
          </div>
        </div>
      ))}
    </div>
  );
}

/* ─── Category Card ────────────────────────────────────────── */

const CategoryCard = memo(function CategoryCard({
  cat,
  onClick,
}: {
  cat: Category;
  onClick: () => void;
}) {
  const imageUrl = getCategoryImage(cat);
  const firstLetter = cat.name.trim().charAt(0).toUpperCase();

  return (
    <button
      onClick={onClick}
      aria-label={`Browse ${cat.name}`}
      className="
        flex-shrink-0
        w-[100px] sm:w-[120px] lg:w-[130px]
        group cursor-pointer
        focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-400 focus-visible:ring-offset-1
        rounded-xl
      "
    >
      {/* Image Container */}
      <div
        className="
          rounded-xl overflow-hidden
          flex items-center justify-center
          h-[88px] sm:h-[100px] lg:h-[108px]
          p-2.5
          transition-transform duration-200
          group-hover:scale-[1.03]
        "
        style={{ backgroundColor: '#f2f2f2' }}
      >
        {imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={imageUrl}
            alt={cat.name}
            loading="lazy"
            draggable={false}
            className="w-full h-full object-contain object-center rounded-lg"
          />
        ) : (
          <div className="
            w-12 h-12 sm:w-14 sm:h-14
            rounded-xl
            bg-gradient-to-br from-violet-500 to-fuchsia-400
            flex items-center justify-center
            text-white text-lg sm:text-xl font-bold
          ">
            {firstLetter}
          </div>
        )}
      </div>

      {/* Title */}
      <p className="
        mt-1.5
        text-[12px] sm:text-[13px]
        font-medium text-gray-800
        text-center leading-snug
        line-clamp-2
        px-0.5
        group-hover:text-violet-700
        transition-colors duration-150
      ">
        {cat.name}
      </p>
    </button>
  );
});

/* ─── Main Component ───────────────────────────────────────── */

export function CategoryIconsRow() {
  const router = useRouter();
  const scrollRef = useRef<HTMLDivElement>(null);
  const { data: categories = [], isLoading } = useCategoryTree();

  const [canScrollRight, setCanScrollRight] = useState(false);

  const homeCategories = useMemo(() => {
    const all = flattenCategories(categories as Category[]);
    return all
      .filter((cat) => {
        const hasProducts = (cat.productCount ?? 0) > 0;
        return cat.is_active !== false && hasProducts && cat.show_in_homepage === true;
      })
      .sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0));
  }, [categories]);

  /* ── Scroll tracking ────────────────────────────────────── */

  const updateScrollState = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    setCanScrollRight(el.scrollLeft < el.scrollWidth - el.clientWidth - 4);
  }, []);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    updateScrollState();
    el.addEventListener('scroll', updateScrollState, { passive: true });
    const ro = new ResizeObserver(updateScrollState);
    ro.observe(el);
    return () => {
      el.removeEventListener('scroll', updateScrollState);
      ro.disconnect();
    };
  }, [homeCategories, updateScrollState]);

  const scrollRight = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    el.scrollBy({ left: el.clientWidth * 0.65, behavior: 'smooth' });
  }, []);

  const handleClick = useCallback(
    (cat: Category) => {
      const isSub = (cat.level ?? 1) > 1;
      const rootSlug = cat.path ? cat.path.split('/')[0] : cat.slug;
      router.push(isSub ? `/categories/${rootSlug}?sub=${cat.id}` : `/categories/${cat.slug}`);
    },
    [router],
  );

  /* ── Render ─────────────────────────────────────────────── */

  if (isLoading) return <CategorySkeleton />;
  if (homeCategories.length === 0) return null;

  return (
    <section className="relative py-3" aria-label="Shop by category">
      {/* Scrollable Row */}
      <div
        ref={scrollRef}
        role="list"
        className="flex gap-3 overflow-x-auto px-4 sm:px-5 hide-scrollbar scroll-smooth"
      >
        {homeCategories.map((cat) => (
          <div key={cat.id} role="listitem">
            <CategoryCard cat={cat} onClick={() => handleClick(cat)} />
          </div>
        ))}
      </div>

      {/* Right scroll arrow — Zepto style */}
      {canScrollRight && (
        <button
          onClick={scrollRight}
          aria-label="Scroll right"
          className="
            absolute right-1 top-1/2 -translate-y-1/2 z-10
            w-9 h-9
            flex items-center justify-center
            bg-white rounded-full
            shadow-[0_2px_8px_rgba(0,0,0,0.15)]
            text-gray-700 hover:text-gray-900
            transition-all duration-150
            hover:shadow-[0_4px_12px_rgba(0,0,0,0.2)]
            active:scale-90
          "
        >
          <ChevronRight size={20} strokeWidth={2.5} />
        </button>
      )}
    </section>
  );
}

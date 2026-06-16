/**
 * ============================================================
 * Category Bar — Horizontal L1 category navigation
 * Supports both Link-based routing AND callback-based filtering
 * ============================================================
 */

'use client';

import { useRef } from 'react';
import { useCategories } from '@/modules/catalog/hooks';

interface CategoryBarProps {
  /** When provided, uses callback-based filtering instead of routing */
  selectedCategoryId?: number | undefined;
  onCategorySelect?: (id: number | undefined) => void;
}

export function CategoryBar({ selectedCategoryId, onCategorySelect }: CategoryBarProps) {
  const { data: categories = [], isLoading } = useCategories();
  const scrollRef = useRef<HTMLDivElement>(null);

  // Filter to root level categories only
  const rootCategories = categories.filter((c: any) => !c.parent && c.is_active !== false);

  const handleSelect = (id: number | undefined) => {
    if (onCategorySelect) {
      onCategorySelect(id);
    }
  };

  return (
    <div
      ref={scrollRef}
      className="w-full h-12 flex items-center gap-2 px-4 bg-white text-sm font-medium border-b border-gray-100 shadow-sm fixed top-16 left-0 z-40 overflow-x-auto scrollbar-hide"
    >
      <div className="max-w-[1440px] mx-auto flex items-center gap-2 w-full justify-center">
        {/* All button */}
        <button
          onClick={() => handleSelect(undefined)}
          className={`flex-shrink-0 px-4 py-1.5 rounded-full text-xs font-bold transition-all whitespace-nowrap ${
            selectedCategoryId === undefined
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
          rootCategories.map((cat: any) => {
            const isActive = selectedCategoryId === cat.id;
            return (
              <button
                key={cat.id}
                onClick={() => handleSelect(cat.id)}
                className={`flex-shrink-0 px-4 py-1.5 rounded-full text-xs font-bold transition-all whitespace-nowrap ${
                  isActive
                    ? 'bg-pink-500 text-white shadow-sm'
                    : 'text-gray-600 hover:bg-pink-50 hover:text-pink-600'
                }`}
              >
                {cat.name}
              </button>
            );
          })
        )}
      </div>
    </div>
  );
}

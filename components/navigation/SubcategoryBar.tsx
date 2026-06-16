/**
 * SubcategoryBar — L2 subcategory pill navigation
 * Shows below CategoryBar when a L1 category is selected
 */
'use client';

import type { Category } from '@/types/product.types';

interface SubcategoryBarProps {
  parentCategory: Category;
  subcategories: Category[];
  selectedSubId: number | undefined;
  onSelect: (id: number | undefined) => void;
}

export function SubcategoryBar({ parentCategory, subcategories, selectedSubId, onSelect }: SubcategoryBarProps) {
  if (subcategories.length === 0) return null;

  return (
    <div className="w-full bg-white/95 backdrop-blur-sm border-b border-gray-100 overflow-x-auto scrollbar-hide">
      <div className="max-w-[1440px] mx-auto flex items-center gap-2 px-4 py-2.5">
        {/* "All [Category]" pill */}
        <button
          onClick={() => onSelect(undefined)}
          className={`flex-shrink-0 px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all whitespace-nowrap ${
            !selectedSubId
              ? 'bg-pink-500 text-white shadow-sm'
              : 'bg-gray-100 text-gray-600 hover:bg-pink-50 hover:text-pink-600'
          }`}
        >
          All {parentCategory.name}
        </button>

        {/* Subcategory pills */}
        {subcategories.map((sub) => {
          const isActive = selectedSubId === sub.id;
          return (
            <button
              key={sub.id}
              onClick={() => onSelect(sub.id)}
              className={`flex-shrink-0 px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all whitespace-nowrap ${
                isActive
                  ? 'bg-pink-500 text-white shadow-sm'
                  : 'bg-gray-100 text-gray-600 hover:bg-pink-50 hover:text-pink-600'
              }`}
            >
              {sub.name}
            </button>
          );
        })}
      </div>
    </div>
  );
}

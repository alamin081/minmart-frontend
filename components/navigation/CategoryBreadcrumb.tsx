'use client';

import Link from 'next/link';
import { ChevronRight, Home } from 'lucide-react';
import type { Category } from '@/types/product.types';

interface CategoryBreadcrumbProps {
  breadcrumbs: Category[];
  onCategorySelect: (categoryId: number) => void;
}

export function CategoryBreadcrumb({
  breadcrumbs = [],
  onCategorySelect,
}: CategoryBreadcrumbProps) {
  return (
    <nav className="flex items-center gap-1.5 text-xs text-gray-400 mb-4 px-1 flex-wrap">
      <Link
        href="/"
        className="flex items-center gap-1 hover:text-pink-500 transition-colors font-medium"
      >
        <Home size={12} /> Home
      </Link>
      {breadcrumbs.map((cat, idx) => {
        const isLast = idx === breadcrumbs.length - 1;
        return (
          <span key={cat.id} className="flex items-center gap-1.5 flex-shrink-0">
            <ChevronRight size={12} className="text-gray-300" />
            {isLast ? (
              <span className="text-gray-700 font-semibold">{cat.name}</span>
            ) : (
              <button
                type="button"
                onClick={() => onCategorySelect(cat.id)}
                className="hover:text-pink-500 transition-colors font-medium cursor-pointer"
              >
                {cat.name}
              </button>
            )}
          </span>
        );
      })}
    </nav>
  );
}

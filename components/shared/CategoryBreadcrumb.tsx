/**
 * CategoryBreadcrumb — Clickable path display from category tree
 * Renders: "Fruits > Fresh > Seasonal" with clickable segments
 */

import type { Category } from '@/types/product.types';

interface CategoryBreadcrumbProps {
  category?: Category | null;
  onClick?: (categoryId: number) => void;
  className?: string;
  size?: 'sm' | 'md';
}

/**
 * Build breadcrumb path by walking up parent chain
 */
function buildPath(category: Category): Category[] {
  const path: Category[] = [];
  let current: Category | undefined = category;
  while (current) {
    path.unshift(current);
    current = current.parent;
  }
  return path;
}

export function CategoryBreadcrumb({ category, onClick, className = '', size = 'sm' }: CategoryBreadcrumbProps) {
  if (!category) {
    return <span className={`text-gray-300 italic ${size === 'sm' ? 'text-xs' : 'text-sm'}`}>No category</span>;
  }

  const path = buildPath(category);
  const textSize = size === 'sm' ? 'text-xs' : 'text-sm';

  return (
    <div className={`flex items-center gap-1 flex-wrap ${textSize} ${className}`}>
      {path.map((cat, idx) => (
        <span key={cat.id} className="flex items-center gap-1">
          {idx > 0 && <span className="text-gray-300">›</span>}
          {onClick ? (
            <button
              type="button"
              onClick={(e) => { e.stopPropagation(); onClick(cat.id); }}
              className="text-gray-600 hover:text-violet-600 hover:underline transition-colors"
            >
              {cat.name}
            </button>
          ) : (
            <span className="text-gray-600">{cat.name}</span>
          )}
        </span>
      ))}
    </div>
  );
}

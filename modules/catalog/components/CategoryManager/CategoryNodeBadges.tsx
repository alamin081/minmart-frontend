/**
 * CategoryNodeBadges — Compact status badges for a category node
 * Renders level pill, status dot, featured star, homepage/menu indicators, product count.
 * On mobile: shows only level + status dot; others behind overflow indicator.
 */
'use client';

import { memo } from 'react';
import { Star, Home, EyeOff } from 'lucide-react';
import { LEVEL_COLORS } from '../../constants/category.constants';

interface CategoryNodeBadgesProps {
  /** Category level (1-4) */
  level: number;
  /** Whether category is active */
  isActive: boolean;
  /** Whether category is featured */
  isFeatured: boolean;
  /** Whether category shows on homepage */
  showInHomepage: boolean;
  /** Whether category shows in navigation menu */
  showInMenu: boolean;
  /** Number of products (optional) */
  productCount?: number;
}

function CategoryNodeBadgesInner({
  level,
  isActive,
  isFeatured,
  showInHomepage,
  showInMenu,
  productCount,
}: CategoryNodeBadgesProps) {
  const levelColor = LEVEL_COLORS[level] || LEVEL_COLORS[1];

  // Count extra badges (hidden on mobile)
  const extraBadges: string[] = [];
  if (isFeatured) extraBadges.push('Featured');
  if (showInHomepage) extraBadges.push('Homepage');
  if (!showInMenu) extraBadges.push('Hidden');

  return (
    <div className="flex items-center gap-1 shrink-0">
      {/* 1. Level badge — always shown */}
      <span
        className={`text-[10px] font-bold px-1.5 py-0.5 rounded-md border leading-none shrink-0 ${levelColor.bg} ${levelColor.text} ${levelColor.border}`}
        title={`Level ${level}`}
      >
        L{level}
      </span>

      {/* 2. Status dot — always shown */}
      <span
        className={`w-2 h-2 rounded-full shrink-0 ${
          isActive ? 'bg-emerald-400' : 'bg-gray-300 ring-1 ring-gray-400/30'
        }`}
        title={isActive ? 'Active' : 'Inactive'}
        aria-label={isActive ? 'Active' : 'Inactive'}
        role="img"
      />

      {/* 3-5. Feature badges — hidden on mobile, shown on sm+ */}
      <div className="hidden sm:flex items-center gap-1">
        {/* 3. Featured badge */}
        {isFeatured && (
          <span
            className="text-amber-400 shrink-0"
            title="Featured"
            aria-label="Featured"
          >
            <Star size={12} className="fill-amber-400" />
          </span>
        )}

        {/* 4. Homepage badge */}
        {showInHomepage && (
          <span
            className="text-blue-400 shrink-0"
            title="Shown on homepage"
            aria-label="Shown on homepage"
          >
            <Home size={12} />
          </span>
        )}

        {/* 5. Menu hidden badge */}
        {!showInMenu && (
          <span
            className="text-red-300 shrink-0"
            title="Hidden from navigation"
            aria-label="Hidden from navigation"
          >
            <EyeOff size={12} />
          </span>
        )}
      </div>

      {/* Mobile overflow indicator for extra badges */}
      {extraBadges.length > 0 && (
        <span
          className="sm:hidden text-[10px] text-gray-400 font-medium shrink-0"
          title={extraBadges.join(', ')}
        >
          +{extraBadges.length}
        </span>
      )}

      {/* 6. Product count */}
      {productCount !== undefined && productCount > 0 && (
        <span
          className="text-[11px] text-gray-400 shrink-0 tabular-nums"
          title={`${productCount} product${productCount !== 1 ? 's' : ''}`}
        >
          ({productCount})
        </span>
      )}
    </div>
  );
}

export const CategoryNodeBadges = memo(CategoryNodeBadgesInner);

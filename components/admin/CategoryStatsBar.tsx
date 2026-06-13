/**
 * CategoryStatsBar — Sticky stats bar for the categories page
 * Shows total, active, featured, and per-level counts as clickable pills.
 * Clicking a pill filters the tree to that status/level.
 */
'use client';

import { useMemo, memo } from 'react';
import { LayoutList, CheckCircle, Star } from 'lucide-react';
import { computeStats } from '@/modules/catalog/utils/category.utils';
import { LEVEL_COLORS } from '@/modules/catalog/constants/category.constants';
import type { CategoryTreeNode, CategoryFilterStatus } from '@/modules/catalog/types/category.types';

// ── Props ────────────────────────────────────────────────

interface CategoryStatsBarProps {
  /** Tree data to compute stats from */
  tree: CategoryTreeNode[];
  /** Whether data is loading */
  isLoading: boolean;
  /** Currently active filter (for highlighting active pill) */
  activeFilter?: CategoryFilterStatus;
  /** Callback when a stat pill is clicked to apply a filter */
  onFilterChange?: (filter: CategoryFilterStatus) => void;
}

// ── Stat Pill ────────────────────────────────────────────

interface StatPillProps {
  label: string;
  value: number;
  icon?: React.ReactNode;
  className?: string;
  isActive?: boolean;
  onClick?: () => void;
}

function StatPill({ label, value, icon, className = '', isActive, onClick }: StatPillProps) {
  return (
    <button
      onClick={onClick}
      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border whitespace-nowrap transition-all
        ${isActive ? 'ring-2 ring-violet-300 shadow-sm' : ''}
        ${className || 'bg-gray-50 border-gray-200 text-gray-600 hover:bg-gray-100'}
        ${onClick ? 'cursor-pointer' : 'cursor-default'}
      `}
      aria-label={`${label}: ${value}`}
      aria-pressed={isActive}
    >
      {icon}
      <span className="text-gray-400">{label}:</span>
      <span className="tabular-nums">{value}</span>
    </button>
  );
}

// ── Skeleton Loading ─────────────────────────────────────

function SkeletonPills() {
  return (
    <div className="flex items-center gap-2 animate-pulse" aria-busy="true">
      {Array.from({ length: 5 }).map((_, i) => (
        <div key={i} className="h-8 w-20 bg-gray-100 rounded-lg" />
      ))}
    </div>
  );
}

// ── Main Component ───────────────────────────────────────

function CategoryStatsBarInner({
  tree,
  isLoading,
  activeFilter,
  onFilterChange,
}: CategoryStatsBarProps) {
  const stats = useMemo(() => computeStats(tree), [tree]);

  if (isLoading) {
    return (
      <div className="sticky top-0 z-10 bg-white/95 backdrop-blur-sm border-b border-gray-100 px-4 py-3 shadow-sm">
        <SkeletonPills />
      </div>
    );
  }

  if (tree.length === 0) return null;

  return (
    <div
      className="sticky top-0 z-10 bg-white/95 backdrop-blur-sm border-b border-gray-100 shadow-sm"
      role="status"
      aria-label="Category statistics"
    >
      <div className="px-4 py-3 overflow-x-auto scrollbar-none">
        <div className="flex items-center gap-2 flex-nowrap sm:flex-wrap">
          {/* Total */}
          <StatPill
            label="Total"
            value={stats.total}
            icon={<LayoutList size={13} className="text-violet-500" />}
            className="bg-violet-50 border-violet-200 text-violet-700 hover:bg-violet-100"
            isActive={activeFilter === 'all'}
            onClick={() => onFilterChange?.('all')}
          />

          {/* Active */}
          <StatPill
            label="Active"
            value={stats.active}
            icon={<CheckCircle size={13} className="text-emerald-500" />}
            className="bg-emerald-50 border-emerald-200 text-emerald-700 hover:bg-emerald-100"
            isActive={activeFilter === 'active'}
            onClick={() => onFilterChange?.('active')}
          />

          {/* Featured */}
          <StatPill
            label="Featured"
            value={stats.featured}
            icon={<Star size={13} className="text-amber-500 fill-amber-500" />}
            className="bg-amber-50 border-amber-200 text-amber-700 hover:bg-amber-100"
            isActive={activeFilter === 'featured'}
            onClick={() => onFilterChange?.('featured')}
          />

          {/* Divider */}
          <div className="w-px h-5 bg-gray-200 shrink-0 hidden sm:block" />

          {/* Per-level counts */}
          {[1, 2, 3, 4].map((lvl) => {
            const count = stats.byLevel[lvl] || 0;
            if (count === 0 && lvl === 4) return null; // Hide L4 if 0
            const c = LEVEL_COLORS[lvl];
            return (
              <StatPill
                key={lvl}
                label={`L${lvl}`}
                value={count}
                className={`${c.bg} ${c.border} ${c.text} hover:opacity-80`}
              />
            );
          })}
        </div>
      </div>
    </div>
  );
}

export const CategoryStatsBar = memo(CategoryStatsBarInner);

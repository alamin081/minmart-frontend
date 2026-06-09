/**
 * CategoryStats — Stats pills row computed from tree data
 */

import type { CategoryStats as Stats } from '../../types/category.types';
import { LEVEL_COLORS } from '../../constants/category.constants';

interface CategoryStatsProps {
  stats: Stats;
}

function StatPill({ label, value, className }: { label: string; value: number; className?: string }) {
  return (
    <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border ${className || 'bg-gray-50 border-gray-200 text-gray-600'}`}>
      <span className="text-gray-400">{label}:</span>
      <span>{value}</span>
    </div>
  );
}

export function CategoryStats({ stats }: CategoryStatsProps) {
  return (
    <div className="flex items-center gap-2 flex-wrap" role="status" aria-label="Category statistics">
      <StatPill label="Total" value={stats.total} className="bg-violet-50 border-violet-200 text-violet-700" />
      <StatPill label="Active" value={stats.active} className="bg-emerald-50 border-emerald-200 text-emerald-700" />
      <StatPill label="Featured" value={stats.featured} className="bg-amber-50 border-amber-200 text-amber-700" />
      {[1, 2, 3, 4].map((lvl) => {
        const count = stats.byLevel[lvl] || 0;
        if (count === 0) return null;
        const c = LEVEL_COLORS[lvl];
        return (
          <StatPill
            key={lvl}
            label={`L${lvl}`}
            value={count}
            className={`${c.bg} ${c.border} ${c.text}`}
          />
        );
      })}
    </div>
  );
}

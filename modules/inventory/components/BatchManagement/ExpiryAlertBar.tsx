/**
 * ExpiryAlertBar — 4 clickable severity pills from /batches/expiring
 */
'use client';

import { useExpiringBatches } from '../../hooks/useExpiringBatches';
import type { BatchFilters } from '../../types/inventory.types';

interface ExpiryAlertBarProps {
  onFilterChange: (filter: BatchFilters['expiryFilter']) => void;
  activeFilter: BatchFilters['expiryFilter'];
}

export function ExpiryAlertBar({ onFilterChange, activeFilter }: ExpiryAlertBarProps) {
  const { data, isLoading } = useExpiringBatches();

  if (isLoading) {
    return (
      <div className="flex items-center gap-2 animate-pulse">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="h-9 w-32 bg-gray-100 rounded-xl" />
        ))}
      </div>
    );
  }

  if (!data) return null;

  const pills: {
    key: BatchFilters['expiryFilter'];
    emoji: string;
    label: string;
    count: number;
    activeClass: string;
    defaultClass: string;
  }[] = [
    {
      key: 'expired',
      emoji: '🔴',
      label: 'Expired',
      count: data.expired,
      activeClass: 'bg-red-600 text-white border-red-600 ring-2 ring-red-300',
      defaultClass: 'bg-red-50 text-red-700 border-red-200 hover:bg-red-100',
    },
    {
      key: 'within7',
      emoji: '🟡',
      label: 'Expiring in 7 days',
      count: data.critical,
      activeClass: 'bg-yellow-500 text-white border-yellow-500 ring-2 ring-yellow-300',
      defaultClass: 'bg-yellow-50 text-yellow-700 border-yellow-200 hover:bg-yellow-100',
    },
    {
      key: 'within30',
      emoji: '🟠',
      label: 'Expiring in 30 days',
      count: data.warning,
      activeClass: 'bg-orange-500 text-white border-orange-500 ring-2 ring-orange-300',
      defaultClass: 'bg-orange-50 text-orange-700 border-orange-200 hover:bg-orange-100',
    },
    {
      key: undefined,
      emoji: '🟢',
      label: 'Healthy batches',
      count: data.healthy,
      activeClass: 'bg-emerald-600 text-white border-emerald-600 ring-2 ring-emerald-300',
      defaultClass: 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100',
    },
  ];

  return (
    <div className="flex items-center gap-2 flex-wrap" role="group" aria-label="Expiry filters">
      {pills.map((p) => {
        const isActive = activeFilter === p.key;
        return (
          <button
            key={p.label}
            onClick={() => onFilterChange(isActive ? undefined : p.key)}
            aria-pressed={isActive}
            className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold border transition-all ${
              isActive ? p.activeClass : p.defaultClass
            }`}
          >
            <span>{p.emoji}</span>
            <span>{p.count}</span>
            <span className="hidden sm:inline">{p.label}</span>
          </button>
        );
      })}
    </div>
  );
}

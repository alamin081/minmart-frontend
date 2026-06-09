/**
 * MovementsFilters — Date range, movement type, reference type, search
 */
'use client';

import { useState, useEffect, useRef } from 'react';
import { Search, X, Filter } from 'lucide-react';
import { SEARCH_DEBOUNCE_MS, MOVEMENT_TYPE_CONFIG } from '../../constants/inventory.constants';
import { MovementType, type ReferenceType } from '../../types/inventory.types';

interface MovementsFiltersProps {
  filters: {
    search?: string;
    type?: MovementType | MovementType[];
    referenceType?: ReferenceType;
    dateFrom?: string;
    dateTo?: string;
  };
  hasActiveFilters: boolean;
  totalCount: number;
  onSearchChange: (s: string) => void;
  onTypeChange: (types: MovementType[] | undefined) => void;
  onReferenceTypeChange: (rt: ReferenceType | undefined) => void;
  onDateRangeChange: (from: string, to: string) => void;
  onClearAll: () => void;
}

const ALL_TYPES = Object.values(MovementType);
const REF_OPTIONS: { value: ReferenceType | ''; label: string }[] = [
  { value: '', label: 'All References' },
  { value: 'order', label: 'Order' },
  { value: 'purchase_order', label: 'Purchase Order' },
  { value: 'manual', label: 'Manual' },
];

export function MovementsFilters({
  filters,
  hasActiveFilters,
  totalCount,
  onSearchChange,
  onTypeChange,
  onReferenceTypeChange,
  onDateRangeChange,
  onClearAll,
}: MovementsFiltersProps) {
  const [localSearch, setLocalSearch] = useState(filters.search ?? '');
  const inputRef = useRef<HTMLInputElement>(null);

  const selectedTypes = Array.isArray(filters.type) ? filters.type : filters.type ? [filters.type] : [];

  useEffect(() => {
    const t = setTimeout(() => onSearchChange(localSearch), SEARCH_DEBOUNCE_MS);
    return () => clearTimeout(t);
  }, [localSearch, onSearchChange]);

  const toggleType = (type: MovementType) => {
    const next = selectedTypes.includes(type)
      ? selectedTypes.filter((t) => t !== type)
      : [...selectedTypes, type];
    onTypeChange(next.length > 0 ? next : undefined);
  };

  return (
    <div className="space-y-3 bg-white rounded-2xl border border-gray-100 p-4 shadow-sm">
      {/* Row 1: Dates + Types */}
      <div className="flex items-center gap-3 flex-wrap">
        <div className="flex items-center gap-2">
          <input
            type="date"
            value={filters.dateFrom ?? ''}
            onChange={(e) => onDateRangeChange(e.target.value, filters.dateTo ?? '')}
            className="px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-violet-400 focus:ring-2 focus:ring-violet-100"
            aria-label="Date from"
          />
          <span className="text-xs text-gray-400">to</span>
          <input
            type="date"
            value={filters.dateTo ?? ''}
            onChange={(e) => onDateRangeChange(filters.dateFrom ?? '', e.target.value)}
            className="px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-violet-400 focus:ring-2 focus:ring-violet-100"
            aria-label="Date to"
          />
        </div>

        <div className="h-6 w-px bg-gray-200" />

        {/* Type toggles */}
        <div className="flex items-center gap-1 flex-wrap">
          {ALL_TYPES.map((type) => {
            const cfg = MOVEMENT_TYPE_CONFIG[type];
            const isActive = selectedTypes.includes(type);
            return (
              <button
                key={type}
                onClick={() => toggleType(type)}
                className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold border transition-all ${
                  isActive
                    ? `${cfg.bgColor} ${cfg.color} ${cfg.borderColor}`
                    : 'bg-gray-50 text-gray-400 border-gray-200 hover:bg-gray-100'
                }`}
              >
                {cfg.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Row 2: Search + Ref type + Clear */}
      <div className="flex items-center gap-3 flex-wrap">
        <div className="flex-1 min-w-[200px] relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" size={14} />
          <input
            ref={inputRef}
            type="text"
            value={localSearch}
            onChange={(e) => setLocalSearch(e.target.value)}
            placeholder="Product name or SKU..."
            className="w-full pl-9 pr-7 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-violet-400 focus:ring-2 focus:ring-violet-100 placeholder:text-gray-300"
            aria-label="Search movements"
          />
          {localSearch && (
            <button onClick={() => { setLocalSearch(''); onSearchChange(''); }} className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600" aria-label="Clear">
              <X size={12} />
            </button>
          )}
        </div>

        <select
          value={filters.referenceType ?? ''}
          onChange={(e) => onReferenceTypeChange(e.target.value ? (e.target.value as ReferenceType) : undefined)}
          className="px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-violet-400 focus:ring-2 focus:ring-violet-100 cursor-pointer"
          aria-label="Filter by reference type"
        >
          {REF_OPTIONS.map((o) => (
            <option key={o.label} value={o.value}>{o.label}</option>
          ))}
        </select>

        {hasActiveFilters && (
          <button onClick={onClearAll} className="text-xs font-medium text-gray-400 hover:text-red-500">
            Clear Filters
          </button>
        )}

        <p className="text-xs text-gray-400 ml-auto">
          Results: <span className="font-semibold text-gray-600">{totalCount.toLocaleString()}</span> movements
        </p>
      </div>
    </div>
  );
}

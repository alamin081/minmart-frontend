/**
 * StockFilters — Search, category, status, warehouse filter bar
 */
'use client';

import { useState, useEffect, useRef } from 'react';
import { Search, X, Filter, SlidersHorizontal } from 'lucide-react';
import { SEARCH_DEBOUNCE_MS } from '../../constants/inventory.constants';
import { StockStatus } from '../../types/inventory.types';
import { STOCK_STATUS_CONFIG } from '../../constants/inventory.constants';

interface StockFiltersProps {
  search: string | undefined;
  status: StockStatus | undefined;
  categoryId: number | undefined;
  activeFilterCount: number;
  onSearchChange: (search: string) => void;
  onStatusChange: (status: StockStatus | undefined) => void;
  onCategoryChange: (categoryId: number | undefined) => void;
  onClearAll: () => void;
}

const STATUS_OPTIONS: { value: StockStatus | undefined; label: string }[] = [
  { value: undefined, label: 'All Status' },
  { value: StockStatus.IN_STOCK, label: 'In Stock' },
  { value: StockStatus.LOW_STOCK, label: 'Low Stock' },
  { value: StockStatus.OUT_OF_STOCK, label: 'Out of Stock' },
];

export function StockFilters({
  search,
  status,
  activeFilterCount,
  onSearchChange,
  onStatusChange,
  onCategoryChange,
  onClearAll,
}: StockFiltersProps) {
  const [localSearch, setLocalSearch] = useState(search ?? '');
  const inputRef = useRef<HTMLInputElement>(null);

  // Debounced search
  useEffect(() => {
    const timer = setTimeout(
      () => onSearchChange(localSearch),
      SEARCH_DEBOUNCE_MS,
    );
    return () => clearTimeout(timer);
  }, [localSearch, onSearchChange]);

  // Sync external changes
  useEffect(() => {
    setLocalSearch(search ?? '');
  }, [search]);

  return (
    <div className="flex items-center gap-3 flex-wrap">
      {/* Search */}
      <div className="flex-1 min-w-[240px] relative">
        <Search
          className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"
          size={16}
        />
        <input
          ref={inputRef}
          type="text"
          value={localSearch}
          onChange={(e) => setLocalSearch(e.target.value)}
          placeholder="Search product name or SKU..."
          aria-label="Search stock"
          className="w-full pl-10 pr-8 py-2.5 bg-white border border-gray-200 rounded-xl text-sm text-gray-900 focus:outline-none focus:border-violet-400 focus:ring-2 focus:ring-violet-100 transition-all placeholder:text-gray-300"
        />
        {localSearch && (
          <button
            onClick={() => {
              setLocalSearch('');
              onSearchChange('');
              inputRef.current?.focus();
            }}
            className="absolute right-2.5 top-1/2 -translate-y-1/2 p-0.5 text-gray-400 hover:text-gray-600"
            aria-label="Clear search"
          >
            <X size={14} />
          </button>
        )}
      </div>

      {/* Status filter */}
      <select
        value={status ?? ''}
        onChange={(e) =>
          onStatusChange(
            e.target.value ? (e.target.value as StockStatus) : undefined,
          )
        }
        className="px-4 py-2.5 border border-gray-200 rounded-xl text-sm text-gray-700 bg-white focus:outline-none focus:border-violet-400 focus:ring-2 focus:ring-violet-100 cursor-pointer appearance-none min-w-[140px]"
        aria-label="Filter by status"
      >
        {STATUS_OPTIONS.map((opt) => (
          <option key={opt.label} value={opt.value ?? ''}>
            {opt.label}
          </option>
        ))}
      </select>

      {/* Active filter count + Clear */}
      {activeFilterCount > 0 && (
        <div className="flex items-center gap-2">
          <span className="flex items-center gap-1 text-xs font-semibold text-violet-600">
            <Filter size={12} />
            {activeFilterCount} active
          </span>
          <button
            onClick={onClearAll}
            className="text-xs font-medium text-gray-400 hover:text-red-500 transition-colors"
          >
            Clear all
          </button>
        </div>
      )}
    </div>
  );
}

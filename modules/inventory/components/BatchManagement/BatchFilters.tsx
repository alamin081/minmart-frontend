/**
 * BatchFilters — Status, expiry, supplier, search
 */
'use client';

import { useState, useEffect, useRef } from 'react';
import { Search, X } from 'lucide-react';
import { SEARCH_DEBOUNCE_MS } from '../../constants/inventory.constants';
import { BatchStatus, type BatchFilters as BatchFiltersType } from '../../types/inventory.types';

interface BatchFiltersProps {
  filters: BatchFiltersType;
  hasActiveFilters: boolean;
  onSearchChange: (s: string) => void;
  onStatusChange: (status: BatchStatus | undefined) => void;
  onExpiryChange: (filter: BatchFiltersType['expiryFilter']) => void;
  onClearAll: () => void;
}

export function BatchFilters({
  filters,
  hasActiveFilters,
  onSearchChange,
  onStatusChange,
  onExpiryChange,
  onClearAll,
}: BatchFiltersProps) {
  const [localSearch, setLocalSearch] = useState(filters.search ?? '');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const t = setTimeout(() => onSearchChange(localSearch), SEARCH_DEBOUNCE_MS);
    return () => clearTimeout(t);
  }, [localSearch, onSearchChange]);

  return (
    <div className="flex items-center gap-3 flex-wrap">
      {/* Search */}
      <div className="flex-1 min-w-[200px] relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" size={14} />
        <input
          ref={inputRef}
          type="text"
          value={localSearch}
          onChange={(e) => setLocalSearch(e.target.value)}
          placeholder="Batch # or product name..."
          className="w-full pl-9 pr-7 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-violet-400 focus:ring-2 focus:ring-violet-100 placeholder:text-gray-300"
          aria-label="Search batches"
        />
        {localSearch && (
          <button onClick={() => { setLocalSearch(''); onSearchChange(''); }} className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600" aria-label="Clear">
            <X size={12} />
          </button>
        )}
      </div>

      {/* Status */}
      <select
        value={filters.status ?? ''}
        onChange={(e) => onStatusChange(e.target.value ? (e.target.value as BatchStatus) : undefined)}
        className="px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-violet-400 focus:ring-2 focus:ring-violet-100 cursor-pointer"
        aria-label="Filter by status"
      >
        <option value="">All Status</option>
        <option value={BatchStatus.ACTIVE}>Active</option>
        <option value={BatchStatus.DEPLETED}>Depleted</option>
      </select>

      {/* Expiry */}
      <select
        value={filters.expiryFilter ?? ''}
        onChange={(e) => onExpiryChange(e.target.value ? (e.target.value as BatchFiltersType['expiryFilter']) : undefined)}
        className="px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-violet-400 focus:ring-2 focus:ring-violet-100 cursor-pointer"
        aria-label="Filter by expiry"
      >
        <option value="">All Expiry</option>
        <option value="expired">Expired</option>
        <option value="within7">Within 7 days</option>
        <option value="within30">Within 30 days</option>
        <option value="noExpiry">No expiry</option>
      </select>

      {hasActiveFilters && (
        <button onClick={onClearAll} className="text-xs font-medium text-gray-400 hover:text-red-500">
          Clear Filters
        </button>
      )}
    </div>
  );
}

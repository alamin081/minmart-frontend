/**
 * CategoryToolbar — Search, filter tabs, expand/collapse controls
 */
'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { Search, ChevronsDownUp, ChevronsUpDown, X } from 'lucide-react';
import { SEARCH_DEBOUNCE_MS } from '../../constants/category.constants';
import type { CategoryFilterStatus } from '../../types/category.types';

interface CategoryToolbarProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
  filterStatus: CategoryFilterStatus;
  onFilterChange: (status: CategoryFilterStatus) => void;
  onExpandAll: () => void;
  onCollapseAll: () => void;
  totalCount: number;
  filteredCount: number | null;
}

const FILTER_TABS: { id: CategoryFilterStatus; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'active', label: 'Active' },
  { id: 'inactive', label: 'Inactive' },
  { id: 'featured', label: 'Featured' },
];

export function CategoryToolbar({
  searchQuery,
  onSearchChange,
  filterStatus,
  onFilterChange,
  onExpandAll,
  onCollapseAll,
  totalCount,
  filteredCount,
}: CategoryToolbarProps) {
  const [localSearch, setLocalSearch] = useState(searchQuery);
  const inputRef = useRef<HTMLInputElement>(null);

  // Debounced search
  useEffect(() => {
    const timer = setTimeout(() => onSearchChange(localSearch), SEARCH_DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [localSearch, onSearchChange]);

  const clearSearch = useCallback(() => {
    setLocalSearch('');
    onSearchChange('');
    inputRef.current?.focus();
  }, [onSearchChange]);

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-3 flex-wrap">
        {/* Search */}
        <div className="flex-1 min-w-[240px] relative">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" size={16} />
          <input
            ref={inputRef}
            type="text"
            value={localSearch}
            onChange={(e) => setLocalSearch(e.target.value)}
            placeholder="Search categories..."
            aria-label="Search categories"
            className="w-full pl-10 pr-8 py-2.5 bg-white border border-gray-200 rounded-xl text-sm text-gray-900 focus:outline-none focus:border-violet-400 focus:ring-2 focus:ring-violet-100 transition-all placeholder:text-gray-300"
          />
          {localSearch && (
            <button
              onClick={clearSearch}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 p-0.5 rounded-full text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors"
              aria-label="Clear search"
            >
              <X size={14} />
            </button>
          )}
        </div>

        {/* Filter tabs */}
        <div className="flex items-center bg-gray-100 rounded-lg p-0.5" role="tablist" aria-label="Category filter">
          {FILTER_TABS.map((tab) => (
            <button
              key={tab.id}
              role="tab"
              aria-selected={filterStatus === tab.id}
              onClick={() => onFilterChange(tab.id)}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-all ${
                filterStatus === tab.id
                  ? 'bg-white text-violet-700 shadow-sm'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Expand/Collapse */}
        <div className="flex items-center gap-1">
          <button
            onClick={onExpandAll}
            className="flex items-center gap-1 px-2.5 py-2 text-xs font-medium text-gray-500 hover:text-violet-600 hover:bg-violet-50 rounded-lg transition-colors"
            aria-label="Expand all categories"
          >
            <ChevronsUpDown size={14} />
            <span className="hidden sm:inline">Expand</span>
          </button>
          <button
            onClick={onCollapseAll}
            className="flex items-center gap-1 px-2.5 py-2 text-xs font-medium text-gray-500 hover:text-violet-600 hover:bg-violet-50 rounded-lg transition-colors"
            aria-label="Collapse all categories"
          >
            <ChevronsDownUp size={14} />
            <span className="hidden sm:inline">Collapse</span>
          </button>
        </div>
      </div>

      {/* Search result count */}
      {filteredCount !== null && (
        <p className="text-xs text-gray-500" aria-live="polite">
          Showing <span className="font-semibold text-violet-600">{filteredCount}</span> of {totalCount}
        </p>
      )}
    </div>
  );
}

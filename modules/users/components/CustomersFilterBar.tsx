/**
 * CustomersFilterBar — search and account status.
 *
 * Presentational: it reports changes upward and holds no filter state
 * of its own. The URL is the single source of truth (CustomersListView).
 *
 * There is deliberately no role control. The Customers screens are a
 * view of one role, pinned in CustomersListView; offering a selector
 * here would turn them into a staff listing.
 */
'use client';

import { SearchInput } from '@/components/shared/SearchInput';
import { ACCOUNT_STATUS_OPTIONS, type CustomerFilters } from '../types';
import type { AccountStatus } from '@/types/api.types';

interface CustomersFilterBarProps {
  filters: CustomerFilters;
  onSearchChange: (value: string) => void;
  onStatusChange: (value: AccountStatus | undefined) => void;
  onReset: () => void;
  hasActiveFilters: boolean;
}

const SELECT_CLASS =
  'w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition';

export function CustomersFilterBar({
  filters,
  onSearchChange,
  onStatusChange,
  onReset,
  hasActiveFilters,
}: CustomersFilterBarProps) {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 mb-4">
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3">
        <div className="xl:col-span-2">
          {/* SearchInput debounces at 300ms by default. */}
          <SearchInput
            value={filters.search ?? ''}
            placeholder="Search name, phone or email..."
            onSearch={onSearchChange}
          />
        </div>

        <select
          aria-label="Filter by account status"
          className={SELECT_CLASS}
          value={filters.status ?? ''}
          onChange={(e) =>
            onStatusChange((e.target.value || undefined) as AccountStatus | undefined)
          }
        >
          <option value="">All statuses</option>
          {ACCOUNT_STATUS_OPTIONS.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>

        <button
          type="button"
          onClick={onReset}
          disabled={!hasActiveFilters}
          className="px-4 py-2.5 rounded-lg border border-gray-300 text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition"
        >
          Reset filters
        </button>
      </div>
    </div>
  );
}

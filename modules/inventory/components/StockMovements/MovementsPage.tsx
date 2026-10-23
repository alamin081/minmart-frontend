/**
 * MovementsPage — Container for Page 2: Stock Movements History
 */
'use client';

import { ArrowUpDown, Download, Loader2 } from 'lucide-react';
import { MovementsFilters } from './MovementsFilters';
import { MovementsTable } from './MovementsTable';
import { useStockMovements } from '../../hooks/useStockMovements';

export function MovementsPage({ basePath = '/dashboard/admin' }: { basePath?: string } = {}) {
  const movements = useStockMovements();

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-violet-200">
            <ArrowUpDown className="text-white" size={22} />
          </div>
          Stock Movement History
        </h1>
        <button
          onClick={movements.exportCSV}
          disabled={movements.isExporting}
          className="flex items-center gap-2 px-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-50 transition-colors shadow-sm"
        >
          {movements.isExporting ? (
            <><Loader2 size={16} className="animate-spin" /> Exporting...</>
          ) : (
            <><Download size={16} /> Export CSV</>
          )}
        </button>
      </div>

      {/* Filters */}
      <MovementsFilters
        filters={movements.filters}
        hasActiveFilters={movements.hasActiveFilters}
        totalCount={movements.meta.total}
        onSearchChange={movements.setSearch}
        onTypeChange={movements.setTypeFilter}
        onReferenceTypeChange={movements.setReferenceTypeFilter}
        onDateRangeChange={movements.setDateRange}
        onClearAll={movements.clearFilters}
      />

      {/* Table */}
      <MovementsTable
        items={movements.items}
        meta={movements.meta}
        isLoading={movements.isLoading}
        onPageChange={movements.setPage}
        onClearFilters={movements.clearFilters}
        basePath={basePath}
      />
    </div>
  );
}

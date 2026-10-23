/**
 * BatchesPage — Container for Page 3: Inventory Batches
 */
'use client';

import { Layers } from 'lucide-react';
import { ExpiryAlertBar } from './ExpiryAlertBar';
import { BatchFilters } from './BatchFilters';
import { BatchTable } from './BatchTable';
import { useInventoryBatches } from '../../hooks/useInventoryBatches';

export function BatchesPage({ basePath = '/dashboard/admin' }: { basePath?: string } = {}) {
  const batches = useInventoryBatches();

  return (
    <div className="space-y-6">
      {/* Header */}
      <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-violet-200">
          <Layers className="text-white" size={22} />
        </div>
        Inventory Batches
      </h1>

      {/* Expiry Alert Bar */}
      <ExpiryAlertBar
        onFilterChange={batches.setExpiryFilter}
        activeFilter={batches.filters.expiryFilter}
      />

      {/* Filters */}
      <BatchFilters
        filters={batches.filters}
        hasActiveFilters={batches.hasActiveFilters}
        onSearchChange={batches.setSearch}
        onStatusChange={batches.setStatusFilter}
        onExpiryChange={batches.setExpiryFilter}
        onClearAll={batches.clearFilters}
      />

      {/* Table */}
      <BatchTable
        items={batches.items}
        meta={batches.meta}
        isLoading={batches.isLoading}
        onPageChange={batches.setPage}
        onClearFilters={batches.clearFilters}
        basePath={basePath}
      />
    </div>
  );
}

/**
 * StockOverviewPage — Container for Page 1: Stock Overview
 * Composes: SummaryCards, LowStockAlerts, Filters, Table, Modals
 */
'use client';

import { useState, useCallback } from 'react';
import { Package } from 'lucide-react';
import { StockSummaryCards } from './StockSummaryCards';
import { LowStockAlerts } from './LowStockAlerts';
import { StockFilters } from './StockFilters';
import { StockTable } from './StockTable';
import { RestockModal } from '../Modals/RestockModal';
import { AdjustStockModal } from '../Modals/AdjustStockModal';
import { useStockOverview } from '../../hooks/useStockOverview';
import { StockStatus, type StockItem } from '../../types/inventory.types';

export function StockOverviewPage({ basePath = '/dashboard/admin' }: { basePath?: string } = {}) {
  const stock = useStockOverview();
  const [restockItem, setRestockItem] = useState<StockItem | null>(null);
  const [adjustItem, setAdjustItem] = useState<StockItem | null>(null);

  const handleRestock = useCallback((item: StockItem) => setRestockItem(item), []);
  const handleAdjust = useCallback((item: StockItem) => setAdjustItem(item), []);

  const handleShowAllLowStock = useCallback(() => {
    stock.setStatusFilter(StockStatus.LOW_STOCK);
  }, [stock]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-violet-200">
              <Package className="text-white" size={22} />
            </div>
            Stock Overview
          </h1>
        </div>
      </div>

      {/* Summary Cards (independent query) */}
      <StockSummaryCards
        onStatusFilter={stock.setStatusFilter}
        activeStatus={stock.filters.status}
      />

      {/* Low Stock Alerts (independent query) */}
      <LowStockAlerts
        onRestock={handleRestock}
        onShowAllLowStock={handleShowAllLowStock}
      />

      {/* Filters */}
      <StockFilters
        search={stock.filters.search}
        status={stock.filters.status}
        categoryId={stock.filters.categoryId}
        activeFilterCount={stock.activeFilterCount}
        onSearchChange={stock.setSearch}
        onStatusChange={stock.setStatusFilter}
        onCategoryChange={stock.setCategoryFilter}
        onClearAll={stock.clearFilters}
      />

      {/* Stock Table */}
      <StockTable
        items={stock.items}
        meta={stock.meta}
        isLoading={stock.isLoading}
        dataUpdatedAt={stock.dataUpdatedAt}
        onRestock={handleRestock}
        onAdjust={handleAdjust}
        onPageChange={stock.setPage}
        basePath={basePath}
      />

      {/* Modals */}
      <RestockModal item={restockItem} onClose={() => setRestockItem(null)} />
      <AdjustStockModal item={adjustItem} onClose={() => setAdjustItem(null)} />
    </div>
  );
}

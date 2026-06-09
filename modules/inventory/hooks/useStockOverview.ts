/**
 * useStockOverview — Main stock table with pagination, filters, auto-refresh
 */
'use client';

import { useState, useCallback, useMemo } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { inventoryApi } from '../api/inventory.api';
import { STOCK_TABLE_REFRESH_MS, STOCK_PAGE_SIZE } from '../constants/inventory.constants';
import type { StockFilters, StockStatus } from '../types/inventory.types';

const STOCK_KEY = ['inventory', 'stock'] as const;

const defaultFilters: StockFilters = {
  page: 1,
  limit: STOCK_PAGE_SIZE,
};

export function useStockOverview() {
  const [filters, setFilters] = useState<StockFilters>(defaultFilters);
  const qc = useQueryClient();

  const query = useQuery({
    queryKey: [...STOCK_KEY, filters],
    queryFn: () => inventoryApi.getStock(filters),
    refetchInterval: STOCK_TABLE_REFRESH_MS,
    staleTime: STOCK_TABLE_REFRESH_MS,
  });

  const setPage = useCallback((page: number) => {
    setFilters((prev) => ({ ...prev, page }));
  }, []);

  const setSearch = useCallback((search: string) => {
    setFilters((prev) => ({ ...prev, search: search || undefined, page: 1 }));
  }, []);

  const setStatusFilter = useCallback((status: StockStatus | undefined) => {
    setFilters((prev) => ({ ...prev, status, page: 1 }));
  }, []);

  const setCategoryFilter = useCallback((categoryId: number | undefined) => {
    setFilters((prev) => ({ ...prev, categoryId, page: 1 }));
  }, []);

  const setWarehouseFilter = useCallback((warehouseId: number | undefined) => {
    setFilters((prev) => ({ ...prev, warehouseId, page: 1 }));
  }, []);

  const setSorting = useCallback((sortBy: string, sortOrder: 'ASC' | 'DESC') => {
    setFilters((prev) => ({ ...prev, sortBy, sortOrder }));
  }, []);

  const clearFilters = useCallback(() => {
    setFilters(defaultFilters);
  }, []);

  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (filters.search) count++;
    if (filters.status) count++;
    if (filters.categoryId) count++;
    if (filters.warehouseId) count++;
    return count;
  }, [filters]);

  const invalidate = useCallback(() => {
    qc.invalidateQueries({ queryKey: STOCK_KEY });
  }, [qc]);

  return {
    ...query,
    items: query.data?.data ?? [],
    meta: query.data?.meta ?? { total: 0, page: 1, limit: STOCK_PAGE_SIZE, pages: 0 },
    filters,
    activeFilterCount,
    setPage,
    setSearch,
    setStatusFilter,
    setCategoryFilter,
    setWarehouseFilter,
    setSorting,
    clearFilters,
    invalidate,
  };
}

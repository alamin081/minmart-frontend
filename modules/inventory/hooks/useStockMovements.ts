/**
 * useStockMovements — Movements page with filters, pagination, CSV export
 */
'use client';

import { useState, useCallback, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { inventoryApi } from '../api/inventory.api';
import { MOVEMENTS_PAGE_SIZE } from '../constants/inventory.constants';
import type { MovementFilters, MovementType, ReferenceType } from '../types/inventory.types';

// Default: last 30 days
function getDefaultDateFrom(): string {
  const d = new Date();
  d.setDate(d.getDate() - 30);
  return d.toISOString().slice(0, 10);
}

const defaultFilters: MovementFilters = {
  page: 1,
  limit: MOVEMENTS_PAGE_SIZE,
  dateFrom: getDefaultDateFrom(),
  dateTo: new Date().toISOString().slice(0, 10),
};

export function useStockMovements() {
  const [filters, setFilters] = useState<MovementFilters>(defaultFilters);
  const [isExporting, setIsExporting] = useState(false);

  const query = useQuery({
    queryKey: ['inventory', 'movements', filters],
    queryFn: () => inventoryApi.getMovements(filters),
    staleTime: 30_000,
  });

  const setPage = useCallback((page: number) => {
    setFilters((prev) => ({ ...prev, page }));
  }, []);

  const setSearch = useCallback((search: string) => {
    setFilters((prev) => ({ ...prev, search: search || undefined, page: 1 }));
  }, []);

  const setTypeFilter = useCallback((type: MovementType[] | undefined) => {
    setFilters((prev) => ({
      ...prev,
      type: type && type.length > 0 ? type : undefined,
      page: 1,
    }));
  }, []);

  const setReferenceTypeFilter = useCallback((referenceType: ReferenceType | undefined) => {
    setFilters((prev) => ({ ...prev, referenceType, page: 1 }));
  }, []);

  const setDateRange = useCallback((dateFrom: string, dateTo: string) => {
    setFilters((prev) => ({ ...prev, dateFrom, dateTo, page: 1 }));
  }, []);

  const clearFilters = useCallback(() => {
    setFilters(defaultFilters);
  }, []);

  const hasActiveFilters = useMemo(() => {
    return !!(
      filters.search ||
      filters.type ||
      filters.referenceType ||
      filters.dateFrom !== defaultFilters.dateFrom ||
      filters.dateTo !== defaultFilters.dateTo
    );
  }, [filters]);

  const exportCSV = useCallback(async () => {
    setIsExporting(true);
    try {
      const { page, limit, ...exportFilters } = filters;
      const blob = await inventoryApi.exportMovements(exportFilters);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `stock-movements-${new Date().toISOString().slice(0, 10)}.csv`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch {
      // Error handled by API interceptor toast
    } finally {
      setIsExporting(false);
    }
  }, [filters]);

  return {
    ...query,
    items: query.data?.data ?? [],
    meta: query.data?.meta ?? { total: 0, page: 1, limit: MOVEMENTS_PAGE_SIZE, pages: 0 },
    filters,
    hasActiveFilters,
    isExporting,
    setPage,
    setSearch,
    setTypeFilter,
    setReferenceTypeFilter,
    setDateRange,
    clearFilters,
    exportCSV,
  };
}

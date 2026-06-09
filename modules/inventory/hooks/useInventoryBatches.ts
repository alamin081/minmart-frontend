/**
 * useInventoryBatches — Batches page with filters, pagination
 */
'use client';

import { useState, useCallback, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { inventoryApi } from '../api/inventory.api';
import { BATCHES_PAGE_SIZE } from '../constants/inventory.constants';
import type { BatchFilters, BatchStatus } from '../types/inventory.types';

const defaultFilters: BatchFilters = {
  page: 1,
  limit: BATCHES_PAGE_SIZE,
};

export function useInventoryBatches() {
  const [filters, setFilters] = useState<BatchFilters>(defaultFilters);

  const query = useQuery({
    queryKey: ['inventory', 'batches', filters],
    queryFn: () => inventoryApi.getBatches(filters),
    staleTime: 60_000,
  });

  const setPage = useCallback((page: number) => {
    setFilters((prev) => ({ ...prev, page }));
  }, []);

  const setSearch = useCallback((search: string) => {
    setFilters((prev) => ({ ...prev, search: search || undefined, page: 1 }));
  }, []);

  const setStatusFilter = useCallback((status: BatchStatus | undefined) => {
    setFilters((prev) => ({ ...prev, status, page: 1 }));
  }, []);

  const setExpiryFilter = useCallback((expiryFilter: BatchFilters['expiryFilter']) => {
    setFilters((prev) => ({ ...prev, expiryFilter, page: 1 }));
  }, []);

  const setSupplierFilter = useCallback((supplierId: number | undefined) => {
    setFilters((prev) => ({ ...prev, supplierId, page: 1 }));
  }, []);

  const clearFilters = useCallback(() => {
    setFilters(defaultFilters);
  }, []);

  const hasActiveFilters = useMemo(() => {
    return !!(filters.search || filters.status || filters.expiryFilter || filters.supplierId);
  }, [filters]);

  return {
    ...query,
    items: query.data?.data ?? [],
    meta: query.data?.meta ?? { total: 0, page: 1, limit: BATCHES_PAGE_SIZE, pages: 0 },
    filters,
    hasActiveFilters,
    setPage,
    setSearch,
    setStatusFilter,
    setExpiryFilter,
    setSupplierFilter,
    clearFilters,
  };
}

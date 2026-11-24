/**
 * useOrders / useOrder — React Query reads for the orders module.
 */
'use client';

import { useQuery, keepPreviousData } from '@tanstack/react-query';
import { orderApi } from '../api';
import { orderKeys } from './order.keys';
import type { OrderFilters } from '../types';

/**
 * Paginated order list for Admin / Manager / Super Admin.
 *
 * `placeholderData: keepPreviousData` keeps the previous page on screen
 * while the next one loads, so paging and filtering do not flash the
 * table's loading state on every keystroke of a debounced search.
 */
export function useOrders(filters: OrderFilters) {
  return useQuery({
    queryKey: orderKeys.list(filters),
    queryFn: () => orderApi.getAll(filters),
    placeholderData: keepPreviousData,
    staleTime: 30_000,
  });
}

/** A single order with items, customer, payment and status history. */
export function useOrder(id: number | null) {
  return useQuery({
    queryKey: orderKeys.detail(id ?? 0),
    queryFn: () => orderApi.getById(id as number),
    enabled: typeof id === 'number' && Number.isFinite(id) && id > 0,
    staleTime: 30_000,
  });
}

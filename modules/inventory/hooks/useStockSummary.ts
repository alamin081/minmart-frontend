/**
 * useStockSummary — 4 stat cards, independent 2-minute refresh
 */
'use client';

import { useQuery } from '@tanstack/react-query';
import { inventoryApi } from '../api/inventory.api';
import { SUMMARY_REFRESH_MS } from '../constants/inventory.constants';

export function useStockSummary() {
  return useQuery({
    queryKey: ['inventory', 'summary'],
    queryFn: () => inventoryApi.getStockSummary(),
    refetchInterval: SUMMARY_REFRESH_MS,
    staleTime: SUMMARY_REFRESH_MS,
  });
}

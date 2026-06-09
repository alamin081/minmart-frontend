/**
 * useExpiringBatches — Expiry alert bar, independent query
 */
'use client';

import { useQuery } from '@tanstack/react-query';
import { inventoryApi } from '../api/inventory.api';

export function useExpiringBatches(days = 30) {
  return useQuery({
    queryKey: ['inventory', 'batches', 'expiring', days],
    queryFn: () => inventoryApi.getExpiringBatches(days),
    staleTime: 5 * 60 * 1000,
  });
}

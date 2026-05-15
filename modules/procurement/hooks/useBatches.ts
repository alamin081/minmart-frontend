/**
 * useBatches — React Query hooks for inventory batch queries
 */
'use client';

import { useQuery } from '@tanstack/react-query';
import { batchApi } from '../api';

const KEY = ['batches'] as const;

export function useBatchesByVariant(variantId: number | null) {
  return useQuery({ queryKey: [...KEY, 'variant', variantId], queryFn: () => batchApi.getByVariant(variantId!), enabled: !!variantId });
}

export function useActiveBatches(variantId: number | null) {
  return useQuery({ queryKey: [...KEY, 'active', variantId], queryFn: () => batchApi.getActiveByVariant(variantId!), enabled: !!variantId });
}

export function useExpiringBatches(days = 30) {
  return useQuery({ queryKey: [...KEY, 'expiring', days], queryFn: () => batchApi.getExpiring(days), staleTime: 60_000 });
}

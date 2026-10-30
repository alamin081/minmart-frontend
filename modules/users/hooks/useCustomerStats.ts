/**
 * useCustomerStats — GET /users/:id/stats
 */
'use client';

import { useQuery } from '@tanstack/react-query';
import { userApi } from '../api';
import { userKeys } from './user.keys';
import type { CustomerStats } from '../types';

/**
 * Order statistics for one customer.
 *
 * No `placeholderData`: the figures must never be shown stale against a
 * different customer, and the cards render "—" while this is pending
 * rather than a zero that would read as a real answer.
 */
export function useCustomerStats(id: number | null) {
  return useQuery<CustomerStats>({
    queryKey: userKeys.stats(id ?? 0),
    queryFn: () => userApi.getStats(id as number),
    enabled: typeof id === 'number' && Number.isFinite(id) && id > 0,
    staleTime: 30_000,
  });
}

/**
 * Order analytics — React Query reads for the dashboard cards.
 *
 * All three back onto existing endpoints in lib/api/analytics.api.ts.
 * Nothing here computes a figure the backend did not supply.
 */
'use client';

import { useQuery } from '@tanstack/react-query';
import { analyticsApi } from '@/lib/api';
import { analyticsKeys } from './analytics.keys';
import type { OrderStatus } from '@/types/order.types';

/** Analytics move slowly; a minute of staleness is plenty. */
const ANALYTICS_STALE_TIME = 60_000;

/**
 * Order counts grouped by status, as a lookup.
 *
 * The backend returns only the statuses that have rows, so a status
 * with no orders is absent rather than zero. `select` fills the gaps so
 * callers can read `counts.PENDING` without guarding for undefined.
 */
export function useOrderStatusCounts() {
  return useQuery({
    queryKey: analyticsKeys.orderStatusCounts(),
    queryFn: () => analyticsApi.getOrderStats(),
    staleTime: ANALYTICS_STALE_TIME,
    select: (rows): Record<OrderStatus, number> => {
      const counts: Record<OrderStatus, number> = {
        PENDING: 0,
        CONFIRMED: 0,
        PROCESSING: 0,
        OUT_FOR_DELIVERY: 0,
        DELIVERED: 0,
        CANCELLED: 0,
      };

      for (const row of rows ?? []) {
        if (row.status in counts) {
          counts[row.status as OrderStatus] = Number(row.count) || 0;
        }
      }

      return counts;
    },
  });
}

/**
 * Totals from GET /admin/analytics/revenue.
 *
 * `total_revenue` is DELIVERED-only by backend definition, which is
 * why CANCELLED orders can never reach it. That meaning is deliberate —
 * do not recompute it here.
 */
export function useRevenueSummary() {
  return useQuery({
    queryKey: analyticsKeys.revenue(),
    queryFn: () => analyticsApi.getRevenue(),
    staleTime: ANALYTICS_STALE_TIME,
  });
}

/**
 * Orders placed in the current Asia/Dhaka business day.
 *
 * The day boundary is resolved server-side. Do not derive "today" from
 * the browser clock: for the six hours either side of Dhaka midnight it
 * disagrees with the backend.
 */
export function useOrdersToday() {
  return useQuery({
    queryKey: analyticsKeys.ordersToday(),
    queryFn: () => analyticsApi.getTodayOrders(),
    staleTime: ANALYTICS_STALE_TIME,
  });
}

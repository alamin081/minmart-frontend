/**
 * Query Key Factory — users / customers
 *
 * Mirrors modules/orders/hooks/order.keys.ts. Keys nest so that
 * invalidating `userKeys.lists()` refreshes every filtered list without
 * touching cached details, and `userKeys.detail(id)` covers that one
 * customer's profile, statistics and addresses together.
 */

import type { CustomerFilters } from '../types';

export const userKeys = {
  all: ['users'] as const,

  lists: () => [...userKeys.all, 'list'] as const,
  /** Filters are part of the key, so each filter combination caches separately. */
  list: (filters: CustomerFilters) => [...userKeys.lists(), filters] as const,

  details: () => [...userKeys.all, 'detail'] as const,
  detail: (id: number) => [...userKeys.details(), id] as const,

  /** Nested under the detail, so one customer invalidates as a unit. */
  stats: (id: number) => [...userKeys.detail(id), 'stats'] as const,
  addresses: (id: number) => [...userKeys.detail(id), 'addresses'] as const,
};

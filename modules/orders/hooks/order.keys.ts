/**
 * Query Key Factory — orders
 *
 * Mirrors modules/catalog/hooks/categoryKeys.ts. Keys nest so that
 * invalidating `orderKeys.lists()` refreshes every filtered list
 * without touching cached details, and `orderKeys.all` clears both.
 */

import type { OrderFilters } from '../types';

export const orderKeys = {
  all: ['orders'] as const,

  lists: () => [...orderKeys.all, 'list'] as const,
  /** Filters are part of the key, so each filter combination caches separately. */
  list: (filters: OrderFilters) => [...orderKeys.lists(), filters] as const,

  details: () => [...orderKeys.all, 'detail'] as const,
  detail: (id: number) => [...orderKeys.details(), id] as const,
};

/**
 * ============================================================
 * useCart Hook — Convenient cart state access
 * ============================================================
 */

'use client';

import { useCartStore } from '@/stores/cart.store';

export function useCart() {
  const store = useCartStore();

  return {
    ...store,
    isEmpty: store.items.length === 0,
    total: store.getTotal(),
    itemCount: store.getItemCount(),
  };
}

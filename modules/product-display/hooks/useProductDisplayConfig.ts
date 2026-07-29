/**
 * useProductDisplayConfig — Fetch resolved display config for a product.
 * Used by both admin editor (live preview) and public storefront.
 *
 * @param mode  'admin' → resolves ALL field values (for live preview toggles)
 *              undefined → resolves only fields in layout sections (public perf)
 */
'use client';

import { useQuery } from '@tanstack/react-query';
import { productDisplayApi } from '../api/productDisplay.api';

export const DISPLAY_CONFIG_BASE_KEY = (productId: number) =>
  ['product-display', productId] as const;

export const DISPLAY_CONFIG_KEY = (productId: number, mode?: string) =>
  ['product-display', productId, mode ?? 'public'] as const;

export function useProductDisplayConfig(productId: number | null, mode?: string) {
  return useQuery({
    queryKey: DISPLAY_CONFIG_KEY(productId!, mode),
    queryFn: () => productDisplayApi.getResolvedDisplay(productId!, mode),
    enabled: !!productId,
    staleTime: 30_000,
  });
}

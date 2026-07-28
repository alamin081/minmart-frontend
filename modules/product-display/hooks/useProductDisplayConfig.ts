/**
 * useProductDisplayConfig — Fetch resolved display config for a product.
 * Used by both admin editor (live preview) and public storefront.
 */
'use client';

import { useQuery } from '@tanstack/react-query';
import { productDisplayApi } from '../api/productDisplay.api';

export const DISPLAY_CONFIG_KEY = (productId: number) =>
  ['product-display', productId] as const;

export function useProductDisplayConfig(productId: number | null) {
  return useQuery({
    queryKey: DISPLAY_CONFIG_KEY(productId!),
    queryFn: () => productDisplayApi.getResolvedDisplay(productId!),
    enabled: !!productId,
    staleTime: 30_000,
  });
}

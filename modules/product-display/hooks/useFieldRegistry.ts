/**
 * useFieldRegistry — Fetch field definitions, optionally filtered by product_type.
 */
'use client';

import { useQuery } from '@tanstack/react-query';
import { productDisplayApi } from '../api/productDisplay.api';

export const FIELD_REGISTRY_KEY = (productType?: string) =>
  ['field-registry', productType] as const;

export function useFieldRegistry(productType?: string) {
  return useQuery({
    queryKey: FIELD_REGISTRY_KEY(productType),
    queryFn: () => productDisplayApi.getFields(productType),
    staleTime: 60_000, // field definitions are stable
  });
}

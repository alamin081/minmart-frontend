'use client';

import { useQuery } from '@tanstack/react-query';
import { categoryApi } from '@/lib/api/category.api';

export interface CategoryProductsParams {
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: string;
  minPrice?: number;
  maxPrice?: number;
  inStock?: boolean;
  subCategoryId?: number;
}

export function useCategoryProducts(
  idOrSlug: string | number,
  params: CategoryProductsParams,
  options?: { initialData?: any }
) {
  return useQuery({
    queryKey: ['categories', idOrSlug, 'products', params],
    queryFn: () => categoryApi.getProductsByIdOrSlug(idOrSlug, params),
    enabled: !!idOrSlug,
    staleTime: 30_000, // 30 seconds stale time
    ...options,
  });
}

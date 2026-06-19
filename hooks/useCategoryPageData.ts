'use client';

import { useQuery } from '@tanstack/react-query';
import { categoryApi } from '@/lib/api/category.api';

export function useCategoryPageData(idOrSlug: string | number) {
  return useQuery({
    queryKey: ['categories', idOrSlug, 'page-data'],
    queryFn: () => categoryApi.getPageData(idOrSlug),
    enabled: !!idOrSlug,
    staleTime: 5 * 60_000, // 5 minutes stale time (since subcategory tree and breadcrumb are static)
  });
}

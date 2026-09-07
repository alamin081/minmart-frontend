'use client';

import { useQuery } from '@tanstack/react-query';
import { categoryApi } from '@/lib/api/category.api';

export function useCategoryBreadcrumb(idOrSlug?: string | number | null) {
  return useQuery({
    queryKey: ['categories', idOrSlug, 'breadcrumbs'],
    queryFn: () => categoryApi.getBreadcrumbs(idOrSlug!),
    enabled: !!idOrSlug,
    staleTime: 60_000,
  });
}

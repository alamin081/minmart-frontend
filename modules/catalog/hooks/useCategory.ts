/**
 * useCategory — Single category detail + breadcrumbs
 */
'use client';

import { useQuery } from '@tanstack/react-query';
import { categoryApi } from '@/lib/api/category.api';
import { categoryKeys } from './categoryKeys';

export function useCategory(id: number | null) {
  return useQuery({
    queryKey: categoryKeys.detail(id!),
    queryFn: () => categoryApi.getById(id!),
    enabled: id !== null && id > 0,
    staleTime: 30_000,
  });
}

export function useCategoryBreadcrumbs(id: number | null) {
  return useQuery({
    queryKey: categoryKeys.breadcrumbs(id!),
    queryFn: () => categoryApi.getBreadcrumbs(id!),
    enabled: id !== null && id > 0,
    staleTime: 60_000,
  });
}

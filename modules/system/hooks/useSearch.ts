'use client';
import { useQuery } from '@tanstack/react-query';
import { searchApi } from '../api';
import type { SearchFilters } from '../types';

export function useGlobalSearch(q: string, page = 1, limit = 20) {
  return useQuery({
    queryKey: ['globalSearch', q, page, limit],
    queryFn: () => searchApi.globalSearch(q, page, limit),
    enabled: q.length >= 2,
    staleTime: 10_000,
  });
}

export function useFilteredSearch(filters: SearchFilters) {
  return useQuery({
    queryKey: ['filteredSearch', filters],
    queryFn: () => searchApi.filteredSearch(filters),
    enabled: !!filters.q && filters.q.length >= 2,
    staleTime: 10_000,
  });
}

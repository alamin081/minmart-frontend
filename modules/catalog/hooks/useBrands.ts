/**
 * useBrands — React Query hooks for fetching and creating brands
 */
'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { brandApi, type CreateBrandRequest } from '@/lib/api/brand.api';
import toast from 'react-hot-toast';

const BRANDS_KEY = ['brands'] as const;

export function useBrands() {
  return useQuery({
    queryKey: [...BRANDS_KEY, 'all'],
    queryFn: () => brandApi.getAll(),
    staleTime: 60_000,
  });
}

export function useCreateBrand() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateBrandRequest) => brandApi.create(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: BRANDS_KEY });
    },
    onError: (err: any) => {
      const msg = err?.response?.data?.message || err?.message || 'Failed to create brand';
      toast.error(Array.isArray(msg) ? msg[0] : msg);
    },
  });
}

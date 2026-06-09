/**
 * useProductTags — React Query hooks for Product Tag management
 * Uses PUT /products/:id/tags to replace all tags at once
 */
'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { tagApi } from '@/lib/api/tag.api';
import toast from 'react-hot-toast';

const PRODUCTS_KEY = ['products'] as const;

export function useUpdateTags(productId: number) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (tags: string[]) => tagApi.replaceTags(productId, tags),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: [...PRODUCTS_KEY, productId] });
      qc.invalidateQueries({ queryKey: PRODUCTS_KEY });
      toast.success('Tags updated');
    },
    onError: (err: any) => {
      toast.error(err?.message || 'Failed to update tags');
    },
  });
}

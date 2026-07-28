/**
 * useRelatedProducts — CRUD hooks for related products.
 */
'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { productDisplayApi } from '../api/productDisplay.api';
import type { AddRelatedProductRequest } from '../types/display.types';
import toast from 'react-hot-toast';
import { getApiErrorMessage } from '@/lib/utils/error';

const RELATED_KEY = (productId: number) =>
  ['product-display-related', productId] as const;

export function useRelatedProducts(productId: number | null) {
  return useQuery({
    queryKey: RELATED_KEY(productId!),
    queryFn: () => productDisplayApi.getRelatedProducts(productId!),
    enabled: !!productId,
    staleTime: 30_000,
  });
}

export function useAddRelatedProduct(productId: number) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: AddRelatedProductRequest) =>
      productDisplayApi.addRelatedProduct(productId, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: RELATED_KEY(productId) });
      toast.success('Related product added');
    },
    onError: (err: any) => {
      toast.error(getApiErrorMessage(err) || 'Failed to add related product', { duration: 5000 });
    },
  });
}

export function useRemoveRelatedProduct(productId: number) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (relatedId: number) =>
      productDisplayApi.removeRelatedProduct(productId, relatedId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: RELATED_KEY(productId) });
      toast.success('Related product removed');
    },
    onError: (err: any) => {
      toast.error(getApiErrorMessage(err) || 'Failed to remove related product', { duration: 5000 });
    },
  });
}

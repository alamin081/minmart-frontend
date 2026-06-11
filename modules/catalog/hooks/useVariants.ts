/**
 * useVariants — React Query hooks for Variant CRUD
 * Variant = the ONLY sellable unit (price, SKU, weight, barcode live here)
 */
'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { variantApi } from '@/lib/api/variant.api';
import type { CreateVariantRequest } from '@/types/product.types';
import toast from 'react-hot-toast';
import { getApiErrorMessage } from '@/lib/utils/error';

const VARIANTS_KEY = ['variants'] as const;
const PRODUCTS_KEY = ['products'] as const;

export function useVariants(productId: number | null) {
  return useQuery({
    queryKey: [...VARIANTS_KEY, productId],
    queryFn: () => variantApi.getByProduct(productId!),
    enabled: !!productId,
    staleTime: 15_000,
  });
}

export function useCreateVariant() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ productId, data }: { productId: number; data: CreateVariantRequest }) =>
      variantApi.create(productId, data),
    onSuccess: (_, vars) => {
      qc.invalidateQueries({ queryKey: [...VARIANTS_KEY, vars.productId] });
      qc.invalidateQueries({ queryKey: [...PRODUCTS_KEY, vars.productId] });
      toast.success('Variant created');
    },
    onError: (err: any) => {
      const message = getApiErrorMessage(err);
      toast.error(message || 'Failed to create variant');
    },
  });
}

export function useUpdateVariant() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      productId,
      variantId,
      data,
    }: {
      productId: number;
      variantId: number;
      data: Partial<CreateVariantRequest>;
    }) => variantApi.update(productId, variantId, data),
    onSuccess: (_, vars) => {
      qc.invalidateQueries({ queryKey: [...VARIANTS_KEY, vars.productId] });
      qc.invalidateQueries({ queryKey: [...PRODUCTS_KEY, vars.productId] });
      toast.success('Variant updated');
    },
    onError: (err: any) => {
      const message = getApiErrorMessage(err);
      toast.error(message || 'Failed to update variant');
    },
  });
}

export function useDeleteVariant() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ productId, variantId }: { productId: number; variantId: number }) =>
      variantApi.delete(productId, variantId),
    onSuccess: (_, vars) => {
      qc.invalidateQueries({ queryKey: [...VARIANTS_KEY, vars.productId] });
      qc.invalidateQueries({ queryKey: [...PRODUCTS_KEY, vars.productId] });
      toast.success('Variant deleted');
    },
    onError: (err: any) => {
      const message = getApiErrorMessage(err);
      toast.error(message || 'Failed to delete variant');
    },
  });
}

export function useSetDefaultVariant() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ productId, variantId }: { productId: number; variantId: number }) =>
      variantApi.setDefault(productId, variantId),
    onSuccess: (_, vars) => {
      qc.invalidateQueries({ queryKey: [...VARIANTS_KEY, vars.productId] });
      qc.invalidateQueries({ queryKey: PRODUCTS_KEY });
      toast.success('Default variant updated');
    },
    onError: (err: any) => {
      const message = getApiErrorMessage(err);
      toast.error(message || 'Failed to set default variant');
    },
  });
}

export function useCheckSku(sku: string) {
  return useQuery({
    queryKey: ['check-sku', sku],
    queryFn: () => variantApi.checkSku(sku),
    enabled: sku.length >= 2,
    staleTime: 10_000,
    retry: false,
  });
}


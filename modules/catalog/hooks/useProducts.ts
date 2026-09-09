/**
 * useProducts — React Query hooks for Product CRUD
 * ============================================================
 * - Improved error handling: shows backend error messages directly
 * - 401 → "Session expired" message
 * - 400 → shows the exact backend validation message
 */
'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { productApi } from '@/lib/api/product.api';
import type { Product, CreateProductRequest, UpdateProductRequest, ProductFilterQuery } from '@/types/product.types';
import toast from 'react-hot-toast';
import { getApiErrorMessage } from '@/lib/utils/error';

const PRODUCTS_KEY = ['products'] as const;

/**
 * Extract a user-friendly error message.
 * - 401 → session expired
 * - 400 → show backend message directly (e.g., "Either provide variants[] or product-level price/sku")
 * - Fallback to generic message
 */
function getProductErrorMessage(err: any, fallback: string): string {
  const status = err?.status || err?.response?.status;

  if (status === 401) {
    return 'Your session expired. Please log in again.';
  }

  // Use the centralized error parser which handles all backend formats
  const parsed = getApiErrorMessage(err);
  if (parsed && parsed !== 'Something went wrong') {
    return parsed;
  }

  return fallback;
}

export function useProducts(filters?: ProductFilterQuery) {
  return useQuery({
    queryKey: [...PRODUCTS_KEY, filters],
    queryFn: () => productApi.getAll(filters),
    staleTime: 30_000,
  });
}

export function useProduct(id: number | null) {
  return useQuery({
    queryKey: [...PRODUCTS_KEY, id],
    queryFn: () => productApi.getById(id!),
    enabled: !!id,
    staleTime: 30_000,
  });
}

export function useCreateProduct() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateProductRequest) => productApi.create(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: PRODUCTS_KEY });
      toast.success('Product created successfully');
    },
    onError: (err: any) => {
      const message = getProductErrorMessage(err, 'Failed to create product');
      toast.error(message, { duration: 6000 });
    },
  });
}

export function useUpdateProduct() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: UpdateProductRequest }) =>
      productApi.update(id, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: PRODUCTS_KEY });
      // Toast is handled by the caller (ProductWizard.handleSubmit)
      // to avoid false-positive when sub-operations (images, tags) fail
    },
    onError: (err: any) => {
      const message = getProductErrorMessage(err, 'Failed to update product');
      toast.error(message, { duration: 6000 });
    },
  });
}

export function useDeleteProduct() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => productApi.delete(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: PRODUCTS_KEY });
      toast.success('Product deleted');
    },
    onError: (err: any) => {
      const message = getProductErrorMessage(err, 'Failed to delete product');
      toast.error(message, { duration: 6000 });
    },
  });
}

export function useRestoreProduct() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => productApi.restore(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: PRODUCTS_KEY });
      toast.success('Product restored');
    },
    onError: (err: any) => {
      const message = getProductErrorMessage(err, 'Failed to restore product');
      toast.error(message, { duration: 6000 });
    },
  });
}

export function useBulkProductAction() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: { ids: number[]; action: 'activate' | 'deactivate' | 'delete' }) =>
      productApi.bulkAction(data),
    onSuccess: (_, vars) => {
      qc.invalidateQueries({ queryKey: PRODUCTS_KEY });
      const labels = { activate: 'activated', deactivate: 'deactivated', delete: 'deleted' };
      toast.success(`${vars.ids.length} product(s) ${labels[vars.action]}`);
    },
    onError: (err: any) => {
      const message = getProductErrorMessage(err, 'Bulk action failed');
      toast.error(message, { duration: 6000 });
    },
  });
}

// ─── Trash (Soft-Deleted Products) ─────────────────────────────

const TRASHED_PRODUCTS_KEY = ['products', 'trashed'] as const;

export function useTrashedProducts(filters?: ProductFilterQuery) {
  return useQuery({
    queryKey: [...TRASHED_PRODUCTS_KEY, filters],
    queryFn: () => productApi.getTrashed(filters),
    staleTime: 30_000,
  });
}

export function useRestoreFromTrash() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => productApi.restore(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: TRASHED_PRODUCTS_KEY });
      qc.invalidateQueries({ queryKey: PRODUCTS_KEY });
      toast.success('Product restored successfully');
    },
    onError: (err: any) => {
      const message = getProductErrorMessage(err, 'Failed to restore product');
      toast.error(message, { duration: 6000 });
    },
  });
}

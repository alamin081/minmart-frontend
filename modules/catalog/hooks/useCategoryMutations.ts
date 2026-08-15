/**
 * useCategoryMutations — Create, Update, Delete with proper invalidation
 */
'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { categoryApi } from '@/lib/api/category.api';
import { categoryKeys } from './categoryKeys';
import type { CreateCategoryRequest, UpdateCategoryRequest } from '@/types/product.types';
import type { DeleteCategoryResponse } from '../types/category.types';
import type { ApiError } from '@/lib/api/client';
import toast from 'react-hot-toast';

interface MutationCallbacks {
  onSuccess?: (id: number) => void;
}

export function useCreateCategory(callbacks?: MutationCallbacks) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateCategoryRequest) => categoryApi.create(data),
    onSuccess: (created) => {
      qc.invalidateQueries({ queryKey: categoryKeys.tree() });
      toast.success(`Category "${created.name}" created successfully`);
      callbacks?.onSuccess?.(created.id);
    },
    onError: (err: ApiError) => {
      toast.error(err.message || 'Failed to create category');
    },
  });
}

export function useUpdateCategory(callbacks?: MutationCallbacks) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: UpdateCategoryRequest }) =>
      categoryApi.update(id, data),
    onSuccess: (updated) => {
      qc.invalidateQueries({ queryKey: categoryKeys.tree() });
      qc.invalidateQueries({ queryKey: categoryKeys.detail(updated.id) });
      toast.success(`Category "${updated.name}" updated`);
      callbacks?.onSuccess?.(updated.id);
    },
    onError: (err: ApiError) => {
      toast.error(err.message || 'Failed to update category');
    },
  });
}

export function useDeleteCategory() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => categoryApi.delete(id),
    onSuccess: (response: DeleteCategoryResponse) => {
      qc.invalidateQueries({ queryKey: categoryKeys.tree() });
      const productNote = response.affectedProducts > 0
        ? ` ${response.affectedProducts} products unassigned.`
        : '';
      toast.success(`Category deleted.${productNote}`);
    },
    onError: (err: ApiError) => {
      if (err.message?.includes('children') || err.message?.includes('subcategor')) {
        toast.error('Cannot delete: move or delete subcategories first');
      } else {
        toast.error(err.message || 'Failed to delete category');
      }
    },
  });
}

export function useUploadCategoryImage(callbacks?: MutationCallbacks) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, imageType, file }: { id: number; imageType: string; file: File }) =>
      categoryApi.uploadImage(id, imageType, file),
    onSuccess: (updated) => {
      qc.invalidateQueries({ queryKey: categoryKeys.tree() });
      qc.invalidateQueries({ queryKey: categoryKeys.detail(updated.id) });
      toast.success(`Image uploaded successfully`);
      callbacks?.onSuccess?.(updated.id);
    },
    onError: (err: ApiError) => {
      toast.error(err.message || 'Failed to upload image');
    },
  });
}

export function useDeleteCategoryImage(callbacks?: MutationCallbacks) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, imageType }: { id: number; imageType: string }) =>
      categoryApi.deleteImage(id, imageType),
    onSuccess: (_, { id }) => {
      qc.invalidateQueries({ queryKey: categoryKeys.tree() });
      qc.invalidateQueries({ queryKey: categoryKeys.detail(id) });
      toast.success(`Image removed successfully`);
      callbacks?.onSuccess?.(id);
    },
    onError: (err: ApiError) => {
      toast.error(err.message || 'Failed to remove image');
    },
  });
}

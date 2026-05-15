/**
 * useCategories — React Query hooks for Category CRUD + tree
 */
'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { categoryApi } from '@/lib/api/category.api';
import type { Category, CreateCategoryRequest, UpdateCategoryRequest } from '@/types/product.types';
import toast from 'react-hot-toast';

const CATEGORIES_KEY = ['categories'] as const;

export function useCategories() {
  return useQuery({
    queryKey: [...CATEGORIES_KEY, 'all'],
    queryFn: () => categoryApi.getAll(),
    staleTime: 60_000,
  });
}

export function useCategoryTree() {
  return useQuery({
    queryKey: [...CATEGORIES_KEY, 'tree'],
    queryFn: () => categoryApi.getTree(),
    staleTime: 60_000,
  });
}

export function useCategory(id: number | null) {
  return useQuery({
    queryKey: [...CATEGORIES_KEY, id],
    queryFn: () => categoryApi.getById(id!),
    enabled: !!id,
  });
}

export function useCreateCategory() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateCategoryRequest) => categoryApi.create(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: CATEGORIES_KEY });
      toast.success('Category created');
    },
    onError: (err: any) => {
      toast.error(err?.message || 'Failed to create category');
    },
  });
}

export function useUpdateCategory() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: UpdateCategoryRequest }) =>
      categoryApi.update(id, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: CATEGORIES_KEY });
      toast.success('Category updated');
    },
    onError: (err: any) => {
      toast.error(err?.message || 'Failed to update category');
    },
  });
}

export function useDeleteCategory() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => categoryApi.delete(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: CATEGORIES_KEY });
      toast.success('Category deleted');
    },
    onError: (err: any) => {
      toast.error(err?.message || 'Failed to delete category');
    },
  });
}

/**
 * useDisplayTemplates — CRUD hooks for product type templates.
 */
'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { productDisplayApi } from '../api/productDisplay.api';
import type { CreateTemplateRequest, UpdateTemplateRequest } from '../types/display.types';
import toast from 'react-hot-toast';
import { getApiErrorMessage } from '@/lib/utils/error';

const TEMPLATES_KEY = ['product-display-templates'] as const;

export function useDisplayTemplates() {
  return useQuery({
    queryKey: TEMPLATES_KEY,
    queryFn: () => productDisplayApi.getTemplates(),
    staleTime: 60_000,
  });
}

export function useCreateTemplate() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateTemplateRequest) => productDisplayApi.createTemplate(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: TEMPLATES_KEY });
      toast.success('Template created');
    },
    onError: (err: any) => {
      toast.error(getApiErrorMessage(err) || 'Failed to create template', { duration: 5000 });
    },
  });
}

export function useUpdateTemplate() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: UpdateTemplateRequest }) =>
      productDisplayApi.updateTemplate(id, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: TEMPLATES_KEY });
      toast.success('Template updated');
    },
    onError: (err: any) => {
      toast.error(getApiErrorMessage(err) || 'Failed to update template', { duration: 5000 });
    },
  });
}

export function useDeleteTemplate() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => productDisplayApi.deleteTemplate(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: TEMPLATES_KEY });
      toast.success('Template deleted');
    },
    onError: (err: any) => {
      toast.error(getApiErrorMessage(err) || 'Failed to delete template', { duration: 5000 });
    },
  });
}

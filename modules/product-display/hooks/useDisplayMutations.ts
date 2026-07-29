/**
 * useDisplayMutations — Mutation hooks for per-product display config,
 * section reordering, and custom attributes.
 */
'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { productDisplayApi } from '../api/productDisplay.api';
import { DISPLAY_CONFIG_BASE_KEY } from './useProductDisplayConfig';
import type {
  UpsertDisplayConfigRequest,
  ReorderSectionsRequest,
  CreateCustomAttributeRequest,
  UpdateCustomAttributeRequest,
} from '../types/display.types';
import toast from 'react-hot-toast';
import { getApiErrorMessage } from '@/lib/utils/error';

// ─── Display Config ─────────────────────────────────────────────

export function useUpsertDisplayConfig(productId: number) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: UpsertDisplayConfigRequest) =>
      productDisplayApi.upsertConfig(productId, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: DISPLAY_CONFIG_BASE_KEY(productId) });
      toast.success('Display configuration saved');
    },
    onError: (err: any) => {
      toast.error(getApiErrorMessage(err) || 'Failed to save display config', { duration: 5000 });
    },
  });
}

export function useResetDisplayConfig(productId: number) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => productDisplayApi.resetConfig(productId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: DISPLAY_CONFIG_BASE_KEY(productId) });
      toast.success('Reset to template defaults');
    },
    onError: (err: any) => {
      toast.error(getApiErrorMessage(err) || 'Failed to reset config', { duration: 5000 });
    },
  });
}

export function useReorderSections(productId: number) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: ReorderSectionsRequest) =>
      productDisplayApi.reorderSections(productId, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: DISPLAY_CONFIG_BASE_KEY(productId) });
    },
    onError: (err: any) => {
      toast.error(getApiErrorMessage(err) || 'Failed to reorder sections', { duration: 5000 });
    },
  });
}

// ─── Custom Attributes ──────────────────────────────────────────

export function useAddCustomField(productId: number) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateCustomAttributeRequest) =>
      productDisplayApi.addCustomField(productId, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: DISPLAY_CONFIG_BASE_KEY(productId) });
      toast.success('Custom field added');
    },
    onError: (err: any) => {
      toast.error(getApiErrorMessage(err) || 'Failed to add custom field', { duration: 5000 });
    },
  });
}

export function useUpdateCustomField(productId: number) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ fieldId, data }: { fieldId: number; data: UpdateCustomAttributeRequest }) =>
      productDisplayApi.updateCustomField(productId, fieldId, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: DISPLAY_CONFIG_BASE_KEY(productId) });
      toast.success('Custom field updated');
    },
    onError: (err: any) => {
      toast.error(getApiErrorMessage(err) || 'Failed to update custom field', { duration: 5000 });
    },
  });
}

export function useDeleteCustomField(productId: number) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (fieldId: number) =>
      productDisplayApi.deleteCustomField(productId, fieldId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: DISPLAY_CONFIG_BASE_KEY(productId) });
      toast.success('Custom field removed');
    },
    onError: (err: any) => {
      toast.error(getApiErrorMessage(err) || 'Failed to remove custom field', { duration: 5000 });
    },
  });
}

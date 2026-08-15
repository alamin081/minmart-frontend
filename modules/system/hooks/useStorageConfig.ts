/**
 * useStorageConfig — React Query hooks for Storage Provider management
 * ============================================================
 * - useStorageProviders: list all configs
 * - useMigrationStatus: migration progress per table
 * - useCreateProvider, useTestProvider, useActivateProvider, useDeleteProvider
 */
'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { storageApi } from '@/lib/api/storage.api';
import type { CreateStorageProviderRequest } from '@/lib/api/storage.api';
import toast from 'react-hot-toast';
import { getApiErrorMessage } from '@/lib/utils/error';

const STORAGE_KEY = ['storage-providers'] as const;
const MIGRATION_KEY = ['storage-migration-status'] as const;

function getErrorMsg(err: any, fallback: string): string {
  const status = err?.status || err?.response?.status;
  if (status === 401) return 'Your session expired. Please log in again.';
  const parsed = getApiErrorMessage(err);
  if (parsed && parsed !== 'Something went wrong') return parsed;
  return fallback;
}

export function useStorageProviders() {
  return useQuery({
    queryKey: [...STORAGE_KEY],
    queryFn: () => storageApi.listProviders(),
    staleTime: 30_000,
  });
}

export function useMigrationStatus() {
  return useQuery({
    queryKey: [...MIGRATION_KEY],
    queryFn: () => storageApi.getMigrationStatus(),
    staleTime: 60_000,
  });
}

export function useCreateProvider() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateStorageProviderRequest) => storageApi.createProvider(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: STORAGE_KEY });
      toast.success('Storage provider created');
    },
    onError: (err: any) => {
      toast.error(getErrorMsg(err, 'Failed to create provider'), { duration: 6000 });
    },
  });
}

export function useTestProvider() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => storageApi.testProvider(id),
    onSuccess: (result) => {
      qc.invalidateQueries({ queryKey: STORAGE_KEY });
      if (result.success) {
        toast.success(result.message);
      } else {
        toast.error(result.message, { duration: 6000 });
      }
    },
    onError: (err: any) => {
      toast.error(getErrorMsg(err, 'Connectivity test failed'), { duration: 6000 });
    },
  });
}

export function useActivateProvider() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => storageApi.activateProvider(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: STORAGE_KEY });
      toast.success('Storage provider activated — all new uploads will use this provider');
    },
    onError: (err: any) => {
      toast.error(getErrorMsg(err, 'Failed to activate provider'), { duration: 6000 });
    },
  });
}

export function useDeleteProvider() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => storageApi.deleteProvider(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: STORAGE_KEY });
      toast.success('Storage provider deleted');
    },
    onError: (err: any) => {
      toast.error(getErrorMsg(err, 'Failed to delete provider'), { duration: 6000 });
    },
  });
}

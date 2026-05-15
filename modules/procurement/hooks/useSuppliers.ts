/**
 * useSuppliers — React Query hooks for Supplier CRUD
 */
'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supplierApi } from '../api';
import type { CreateSupplierRequest, UpdateSupplierRequest } from '../types';
import toast from 'react-hot-toast';

const KEY = ['suppliers'] as const;

export function useSuppliers() {
  return useQuery({ queryKey: KEY, queryFn: () => supplierApi.getAll(), staleTime: 60_000 });
}

export function useSupplier(id: number | null) {
  return useQuery({ queryKey: [...KEY, id], queryFn: () => supplierApi.getById(id!), enabled: !!id });
}

export function useCreateSupplier() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (d: CreateSupplierRequest) => supplierApi.create(d),
    onSuccess: () => { qc.invalidateQueries({ queryKey: KEY }); toast.success('Supplier created'); },
    onError: (e: any) => toast.error(e?.message || 'Failed to create supplier'),
  });
}

export function useUpdateSupplier() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: UpdateSupplierRequest }) => supplierApi.update(id, data),
    onSuccess: () => { qc.invalidateQueries({ queryKey: KEY }); toast.success('Supplier updated'); },
    onError: (e: any) => toast.error(e?.message || 'Failed to update supplier'),
  });
}

export function useDeleteSupplier() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => supplierApi.delete(id),
    onSuccess: () => { qc.invalidateQueries({ queryKey: KEY }); toast.success('Supplier deleted'); },
    onError: (e: any) => toast.error(e?.message || 'Failed to delete supplier'),
  });
}

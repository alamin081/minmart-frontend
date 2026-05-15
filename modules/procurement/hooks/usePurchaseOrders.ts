/**
 * usePurchaseOrders — React Query hooks for PO CRUD + workflow
 */
'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { purchaseOrderApi } from '../api';
import type { CreatePORequest, ReceiveStockRequest } from '../types';
import toast from 'react-hot-toast';

const KEY = ['purchaseOrders'] as const;

export function usePurchaseOrders() {
  return useQuery({ queryKey: KEY, queryFn: () => purchaseOrderApi.getAll(), staleTime: 30_000 });
}

export function usePurchaseOrder(id: number | null) {
  return useQuery({ queryKey: [...KEY, id], queryFn: () => purchaseOrderApi.getById(id!), enabled: !!id });
}

export function useCreatePO() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (d: CreatePORequest) => purchaseOrderApi.create(d),
    onSuccess: () => { qc.invalidateQueries({ queryKey: KEY }); toast.success('Purchase order created'); },
    onError: (e: any) => toast.error(e?.message || 'Failed to create PO'),
  });
}

export function useUpdatePOStatus() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status }: { id: number; status: string }) => purchaseOrderApi.updateStatus(id, status),
    onSuccess: (_, v) => { qc.invalidateQueries({ queryKey: KEY }); qc.invalidateQueries({ queryKey: [...KEY, v.id] }); toast.success('Status updated'); },
    onError: (e: any) => toast.error(e?.message || 'Failed to update status'),
  });
}

export function useReceiveStock() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: ReceiveStockRequest }) => purchaseOrderApi.receive(id, data),
    onSuccess: (_, v) => {
      qc.invalidateQueries({ queryKey: KEY });
      qc.invalidateQueries({ queryKey: [...KEY, v.id] });
      qc.invalidateQueries({ queryKey: ['inventory'] });
      qc.invalidateQueries({ queryKey: ['batches'] });
      toast.success('Stock received successfully');
    },
    onError: (e: any) => toast.error(e?.message || 'Receiving failed'),
  });
}

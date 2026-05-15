/**
 * useWarehouses — React Query hooks for Warehouse CRUD
 */
'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { warehouseApi } from '../api';
import type { CreateWarehouseRequest, UpdateWarehouseRequest } from '../types';
import toast from 'react-hot-toast';

const KEY = ['warehouses'] as const;

export function useWarehouses() {
  return useQuery({ queryKey: KEY, queryFn: () => warehouseApi.getAll(), staleTime: 60_000 });
}

export function useWarehouse(id: number | null) {
  return useQuery({
    queryKey: [...KEY, id],
    queryFn: () => warehouseApi.getById(id!),
    enabled: !!id,
  });
}

export function useCreateWarehouse() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateWarehouseRequest) => warehouseApi.create(data),
    onSuccess: () => { qc.invalidateQueries({ queryKey: KEY }); toast.success('Warehouse created'); },
    onError: (e: any) => toast.error(e?.message || 'Failed to create warehouse'),
  });
}

export function useUpdateWarehouse() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: UpdateWarehouseRequest }) => warehouseApi.update(id, data),
    onSuccess: () => { qc.invalidateQueries({ queryKey: KEY }); toast.success('Warehouse updated'); },
    onError: (e: any) => toast.error(e?.message || 'Failed to update warehouse'),
  });
}

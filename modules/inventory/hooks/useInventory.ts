/**
 * useInventory — React Query hooks for stock operations
 * All stock is at variant + warehouse level
 */
'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { inventoryStockApi } from '../api';
import type { RestockRequest, AdjustStockRequest, TransferStockRequest } from '../types';
import toast from 'react-hot-toast';

const INVENTORY_KEY = ['inventory'] as const;
const VARIANT_STOCK_KEY = ['variantStock'] as const;

export function useProductInventory(productId: number | null) {
  return useQuery({
    queryKey: [...INVENTORY_KEY, 'product', productId],
    queryFn: () => inventoryStockApi.getByProduct(productId!),
    enabled: !!productId,
    staleTime: 15_000,
  });
}

export function useVariantStock(variantId: number | null) {
  return useQuery({
    queryKey: [...VARIANT_STOCK_KEY, variantId],
    queryFn: () => inventoryStockApi.getVariantStock(variantId!),
    enabled: !!variantId,
    staleTime: 15_000,
    refetchInterval: 15_000, // Real-time polling fallback
  });
}

export function useStockMovements(variantId: number | null, limit = 50) {
  return useQuery({
    queryKey: ['stockMovements', variantId, limit],
    queryFn: () => inventoryStockApi.getMovements(variantId!, limit),
    enabled: !!variantId,
    staleTime: 10_000,
  });
}

export function useRestock() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: RestockRequest) => inventoryStockApi.restock(data),
    onSuccess: (_, vars) => {
      qc.invalidateQueries({ queryKey: INVENTORY_KEY });
      qc.invalidateQueries({ queryKey: [...VARIANT_STOCK_KEY, vars.variant_id] });
      qc.invalidateQueries({ queryKey: ['stockMovements', vars.variant_id] });
      toast.success('Stock restocked successfully');
    },
    onError: (e: any) => toast.error(e?.message || 'Restock failed'),
  });
}

export function useAdjustStock() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: AdjustStockRequest) => inventoryStockApi.adjust(data),
    onSuccess: (_, vars) => {
      qc.invalidateQueries({ queryKey: INVENTORY_KEY });
      qc.invalidateQueries({ queryKey: [...VARIANT_STOCK_KEY, vars.variant_id] });
      qc.invalidateQueries({ queryKey: ['stockMovements', vars.variant_id] });
      toast.success('Stock adjusted successfully');
    },
    onError: (e: any) => toast.error(e?.message || 'Adjustment failed'),
  });
}

export function useTransferStock() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: TransferStockRequest) => inventoryStockApi.transfer(data),
    onSuccess: (_, vars) => {
      qc.invalidateQueries({ queryKey: INVENTORY_KEY });
      qc.invalidateQueries({ queryKey: [...VARIANT_STOCK_KEY, vars.variant_id] });
      qc.invalidateQueries({ queryKey: ['stockMovements', vars.variant_id] });
      qc.invalidateQueries({ queryKey: ['warehouses'] });
      toast.success('Stock transferred successfully');
    },
    onError: (e: any) => toast.error(e?.message || 'Transfer failed'),
  });
}

/**
 * useStockMutations — Restock, Adjust, Threshold with optimistic updates
 */
'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { inventoryApi } from '../api/inventory.api';
import type {
  RestockDto,
  AdjustStockDto,
  UpdateThresholdDto,
  StockItem,
} from '../types/inventory.types';
import type { ApiError } from '@/lib/api/client';
import toast from 'react-hot-toast';

const STOCK_KEYS = {
  all: ['inventory', 'stock'],
  summary: ['inventory', 'summary'],
  lowStock: ['inventory', 'low-stock'],
};

function invalidateAll(qc: ReturnType<typeof useQueryClient>) {
  qc.invalidateQueries({ queryKey: STOCK_KEYS.all });
  qc.invalidateQueries({ queryKey: STOCK_KEYS.summary });
  qc.invalidateQueries({ queryKey: STOCK_KEYS.lowStock });
}

export function useRestock(callbacks?: { onSuccess?: () => void }) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: RestockDto) => inventoryApi.restock(data),
    onSuccess: (res) => {
      const movement = res?.movement;
      if (movement?.variant) {
        const name = movement.variant.product?.name || movement.variant.name || 'item';
        const unitDisplay = movement.variant.unitDisplay || '';
        toast.success(
          `Successfully restocked +${movement.quantity} ${unitDisplay} of ${name}`,
        );
      } else {
        toast.success('Stock restocked successfully');
      }
      invalidateAll(qc);
      callbacks?.onSuccess?.();
    },
    onError: (err: ApiError) => {
      toast.error(err.message || 'Failed to restock');
    },
  });
}

export function useAdjustStock(callbacks?: { onSuccess?: () => void }) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: AdjustStockDto) => inventoryApi.adjust(data),
    onSuccess: (res) => {
      const { movement } = res;
      toast.success(
        `Successfully adjusted stock by ${movement.quantity > 0 ? '+' : ''}${movement.quantity} ${movement.variant.unitDisplay}`,
      );
      invalidateAll(qc);
      callbacks?.onSuccess?.();
    },
    onError: (err: ApiError) => {
      if (err.message?.toLowerCase().includes('negative')) {
        toast.error('Adjustment would result in negative stock');
      } else {
        toast.error(err.message || 'Failed to adjust stock');
      }
    },
  });
}

export function useUpdateThreshold() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      stockId,
      threshold,
    }: {
      stockId: number;
      threshold: number;
    }) => inventoryApi.updateThreshold(stockId, { threshold }),
    onMutate: async ({ stockId, threshold }) => {
      // Optimistic update: update threshold in all stock queries
      await qc.cancelQueries({ queryKey: STOCK_KEYS.all });
      const prevQueries = qc.getQueriesData<{
        data: StockItem[];
        meta: unknown;
      }>({ queryKey: STOCK_KEYS.all });

      qc.setQueriesData<{ data: StockItem[]; meta: unknown }>(
        { queryKey: STOCK_KEYS.all },
        (old) => {
          if (!old) return old;
          return {
            ...old,
            data: old.data.map((item) =>
              item.id === stockId
                ? { ...item, low_stock_threshold: threshold }
                : item,
            ),
          };
        },
      );

      return { prevQueries };
    },
    onError: (err: ApiError, _vars, context) => {
      // Rollback on error
      if (context?.prevQueries) {
        for (const [key, data] of context.prevQueries) {
          qc.setQueryData(key, data);
        }
      }
      toast.error(err.message || 'Failed to update threshold');
    },
    onSettled: () => {
      qc.invalidateQueries({ queryKey: STOCK_KEYS.summary });
      qc.invalidateQueries({ queryKey: STOCK_KEYS.lowStock });
    },
  });
}

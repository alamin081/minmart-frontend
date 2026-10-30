/**
 * Order mutations — status update and cancellation.
 *
 * Both write the fresh order straight into the detail cache and then
 * invalidate the lists, so the open detail view updates without a
 * second round trip while every cached filter combination refetches.
 */
'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { orderApi } from '../api';
import { orderKeys } from './order.keys';
import { showToast } from '@/lib/utils/toast';
import { getApiErrorMessage } from '@/lib/utils/error';
import type { Order, OrderStatus } from '@/types/order.types';

interface UpdateStatusVars {
  id: number;
  status: OrderStatus;
}

interface CancelVars {
  id: number;
  reason?: string;
}

export function useUpdateOrderStatus() {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: ({ id, status }: UpdateStatusVars) => orderApi.updateStatus(id, { status }),
    onSuccess: (updated: Order, vars) => {
      // Seed the detail cache with the server's answer, then let the
      // lists refetch — their rows carry joined payment data this
      // response does not necessarily include.
      if (updated?.id) {
        qc.setQueryData(orderKeys.detail(vars.id), updated);
      }
      qc.invalidateQueries({ queryKey: orderKeys.detail(vars.id) });
      qc.invalidateQueries({ queryKey: orderKeys.lists() });
      // Status counts on the dashboard change with this.
      qc.invalidateQueries({ queryKey: ['analytics'] });
      showToast.success('Order status updated');
    },
    onError: (error: unknown) => {
      showToast.error(getApiErrorMessage(error));
    },
  });
}

export function useCancelOrder() {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: ({ id, reason }: CancelVars) => orderApi.cancel(id, reason ? { reason } : undefined),
    onSuccess: (updated: Order, vars) => {
      if (updated?.id) {
        qc.setQueryData(orderKeys.detail(vars.id), updated);
      }
      qc.invalidateQueries({ queryKey: orderKeys.detail(vars.id) });
      qc.invalidateQueries({ queryKey: orderKeys.lists() });
      qc.invalidateQueries({ queryKey: ['analytics'] });
      // Cancelling releases reserved stock on the backend.
      qc.invalidateQueries({ queryKey: ['inventory'] });
      showToast.success('Order cancelled');
    },
    onError: (error: unknown) => {
      showToast.error(getApiErrorMessage(error));
    },
  });
}

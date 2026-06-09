/**
 * useLowStockAlerts — Low stock alert section, independent 2-minute refresh
 */
'use client';

import { useQuery } from '@tanstack/react-query';
import { inventoryApi } from '../api/inventory.api';
import { LOW_STOCK_REFRESH_MS, LOW_STOCK_ALERT_LIMIT } from '../constants/inventory.constants';

export function useLowStockAlerts(limit = LOW_STOCK_ALERT_LIMIT) {
  return useQuery({
    queryKey: ['inventory', 'low-stock', limit],
    queryFn: () => inventoryApi.getLowStock(limit),
    refetchInterval: LOW_STOCK_REFRESH_MS,
    staleTime: LOW_STOCK_REFRESH_MS,
  });
}

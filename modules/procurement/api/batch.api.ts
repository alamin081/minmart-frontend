/**
 * Batch API — Inventory batch queries
 */
import apiClient from '@/lib/api/client';
import type { InventoryBatch } from '../types';

export const batchApi = {
  async getByVariant(variantId: number): Promise<InventoryBatch[]> {
    const r = await apiClient.get(`/inventory/variant/${variantId}/batches`);
    return r.data.data || r.data;
  },
  async getActiveByVariant(variantId: number): Promise<InventoryBatch[]> {
    const r = await apiClient.get(`/inventory/variant/${variantId}/batches/active`);
    return r.data.data || r.data;
  },
  async getExpiring(days = 30): Promise<InventoryBatch[]> {
    const r = await apiClient.get(`/inventory/batches/expiring`, { params: { days } });
    return r.data.data || r.data;
  },
};

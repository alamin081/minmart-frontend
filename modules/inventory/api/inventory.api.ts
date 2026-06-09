/**
 * Inventory API — All typed Axios calls
 * Uses shared apiClient from lib/api/client.ts
 */

import apiClient from '@/lib/api/client';
import type {
  StockItem,
  StockSummary,
  StockMovement,
  InventoryBatch,
  ExpiringBatchSummary,
  RestockDto,
  RestockResponse,
  AdjustStockDto,
  AdjustResponse,
  UpdateThresholdDto,
  StockFilters,
  MovementFilters,
  BatchFilters,
  PaginatedResponse,
} from '../types/inventory.types';

// ── Helpers ──────────────────────────────────────────────

function cleanParams(params: Record<string, unknown>): Record<string, unknown> {
  const cleaned: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && value !== '') {
      cleaned[key] = value;
    }
  }
  return cleaned;
}

// ── Stock APIs ───────────────────────────────────────────

export const inventoryApi = {
  // Stock overview
  async getStock(filters: StockFilters): Promise<PaginatedResponse<StockItem>> {
    const res = await apiClient.get('/inventory/stock', {
      params: cleanParams(filters as unknown as Record<string, unknown>),
    });
    return res.data;
  },

  async getStockSummary(): Promise<StockSummary> {
    const res = await apiClient.get('/inventory/stock/summary');
    return res.data.data ?? res.data;
  },

  async getLowStock(limit = 5): Promise<StockItem[]> {
    const res = await apiClient.get('/inventory/low-stock', {
      params: { limit },
    });
    return res.data.data ?? res.data;
  },

  // Mutations
  async restock(data: RestockDto): Promise<RestockResponse> {
    const res = await apiClient.post('/inventory/restock', data);
    return res.data.data ?? res.data;
  },

  async adjust(data: AdjustStockDto): Promise<AdjustResponse> {
    const res = await apiClient.post('/inventory/adjust', data);
    return res.data.data ?? res.data;
  },

  async updateThreshold(
    stockId: number,
    data: UpdateThresholdDto,
  ): Promise<StockItem> {
    const res = await apiClient.patch(
      `/inventory/stock/${stockId}/threshold`,
      data,
    );
    return res.data.data ?? res.data;
  },

  // Movements
  async getMovements(
    filters: MovementFilters,
  ): Promise<PaginatedResponse<StockMovement>> {
    const params = cleanParams(
      filters as unknown as Record<string, unknown>,
    );
    if (Array.isArray(filters.type)) {
      params.type = filters.type.join(',');
    }
    const res = await apiClient.get('/inventory/movements', { params });
    return res.data;
  },

  async exportMovements(
    filters: Omit<MovementFilters, 'page' | 'limit'>,
  ): Promise<Blob> {
    const params = cleanParams(
      filters as unknown as Record<string, unknown>,
    );
    if (Array.isArray(filters.type)) {
      params.type = filters.type.join(',');
    }
    const res = await apiClient.get('/inventory/movements/export', {
      params,
      responseType: 'blob',
    });
    return res.data;
  },

  // Batches
  async getBatches(
    filters: BatchFilters,
  ): Promise<PaginatedResponse<InventoryBatch>> {
    const res = await apiClient.get('/inventory/batches', {
      params: cleanParams(filters as unknown as Record<string, unknown>),
    });
    return res.data;
  },

  async getExpiringBatches(days = 30): Promise<ExpiringBatchSummary> {
    const res = await apiClient.get('/inventory/batches/expiring', {
      params: { days },
    });
    return res.data.data ?? res.data;
  },
};

/**
 * ============================================================
 * Inventory API — Stock Management
 * ============================================================
 */

import apiClient from './client';

// ──────────────────────────────────────────────
// Types
// ──────────────────────────────────────────────

export interface Inventory {
  id: number;
  productId: number;
  storeId?: number;
  quantity: number;
  reservedQuantity: number;
  availableQuantity: number;
  lowStockThreshold: number;
  updatedAt: string;
}

export interface CreateInventoryRequest {
  productId: number;
  storeId?: number;
  quantity: number;
  lowStockThreshold?: number;
}

export interface UpdateInventoryRequest {
  quantity?: number;
  lowStockThreshold?: number;
}

// ──────────────────────────────────────────────
// API Functions
// ──────────────────────────────────────────────

export const inventoryApi = {
  async getByProduct(productId: number | string): Promise<Inventory> {
    const res = await apiClient.get(`/inventory/product/${productId}`);
    return res.data;
  },

  async create(data: CreateInventoryRequest): Promise<Inventory> {
    const res = await apiClient.post('/inventory', data);
    return res.data;
  },

  async update(id: number | string, data: UpdateInventoryRequest): Promise<Inventory> {
    const res = await apiClient.patch(`/inventory/${id}`, data);
    return res.data;
  },
};

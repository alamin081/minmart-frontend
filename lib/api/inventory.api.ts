/**
 * Inventory API
 */
import apiClient from './client';
import type { Inventory, CreateInventoryRequest, UpdateInventoryRequest } from '@/types/product.types';

export const inventoryApi = {
  async getByProduct(productId: number): Promise<Inventory[]> {
    const res = await apiClient.get(`/inventory/product/${productId}`);
    return res.data.data || res.data;
  },

  async create(data: CreateInventoryRequest): Promise<Inventory> {
    const res = await apiClient.post('/inventory', data);
    return res.data.data || res.data;
  },

  async update(id: number, data: UpdateInventoryRequest): Promise<Inventory> {
    const res = await apiClient.patch(`/inventory/${id}`, data);
    return res.data.data || res.data;
  },
};

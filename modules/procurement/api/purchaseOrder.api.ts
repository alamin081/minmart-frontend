/**
 * Purchase Order API — Create, status updates, receiving
 */
import apiClient from '@/lib/api/client';
import type { PurchaseOrder, CreatePORequest, ReceiveStockRequest } from '../types';

export const purchaseOrderApi = {
  async getAll(): Promise<PurchaseOrder[]> {
    const r = await apiClient.get('/purchase-orders');
    return r.data.data || r.data;
  },
  async getById(id: number): Promise<PurchaseOrder> {
    const r = await apiClient.get(`/purchase-orders/${id}`);
    return r.data.data || r.data;
  },
  async create(data: CreatePORequest): Promise<PurchaseOrder> {
    const r = await apiClient.post('/purchase-orders', data);
    return r.data.data || r.data;
  },
  async updateStatus(id: number, status: string): Promise<PurchaseOrder> {
    const r = await apiClient.patch(`/purchase-orders/${id}/status`, { status });
    return r.data.data || r.data;
  },
  async receive(id: number, data: ReceiveStockRequest): Promise<PurchaseOrder> {
    const r = await apiClient.post(`/purchase-orders/${id}/receive`, data);
    return r.data.data || r.data;
  },
};

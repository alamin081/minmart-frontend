/**
 * Warehouse API — CRUD for warehouse management
 */
import apiClient from '@/lib/api/client';
import type { Warehouse, CreateWarehouseRequest, UpdateWarehouseRequest } from '../types';

export const warehouseApi = {
  async getAll(): Promise<Warehouse[]> {
    const res = await apiClient.get('/warehouses');
    return res.data.data || res.data;
  },

  async getById(id: number): Promise<Warehouse> {
    const res = await apiClient.get(`/warehouses/${id}`);
    return res.data.data || res.data;
  },

  async create(data: CreateWarehouseRequest): Promise<Warehouse> {
    const res = await apiClient.post('/warehouses', data);
    return res.data.data || res.data;
  },

  async update(id: number, data: UpdateWarehouseRequest): Promise<Warehouse> {
    const res = await apiClient.patch(`/warehouses/${id}`, data);
    return res.data.data || res.data;
  },
};

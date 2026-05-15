/**
 * Supplier API — CRUD
 */
import apiClient from '@/lib/api/client';
import type { Supplier, CreateSupplierRequest, UpdateSupplierRequest } from '../types';

export const supplierApi = {
  async getAll(): Promise<Supplier[]> {
    const r = await apiClient.get('/suppliers');
    return r.data.data || r.data;
  },
  async getById(id: number): Promise<Supplier> {
    const r = await apiClient.get(`/suppliers/${id}`);
    return r.data.data || r.data;
  },
  async create(data: CreateSupplierRequest): Promise<Supplier> {
    const r = await apiClient.post('/suppliers', data);
    return r.data.data || r.data;
  },
  async update(id: number, data: UpdateSupplierRequest): Promise<Supplier> {
    const r = await apiClient.patch(`/suppliers/${id}`, data);
    return r.data.data || r.data;
  },
  async delete(id: number): Promise<void> {
    await apiClient.delete(`/suppliers/${id}`);
  },
};

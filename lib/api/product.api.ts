/**
 * Products API — CRUD + soft delete/restore
 */
import apiClient from './client';
import type { Product, CreateProductRequest, UpdateProductRequest, ProductFilterQuery } from '@/types/product.types';

export const productApi = {
  async getAll(params?: ProductFilterQuery) {
    const res = await apiClient.get('/products', { params });
    const d = res.data;
    return { data: d.data || d, meta: d.meta };
  },

  async getById(id: number): Promise<Product> {
    const res = await apiClient.get(`/products/${id}`);
    return res.data.data || res.data;
  },

  async create(data: CreateProductRequest): Promise<Product> {
    const res = await apiClient.post('/products', data);
    return res.data.data || res.data;
  },

  async update(id: number, data: UpdateProductRequest): Promise<Product> {
    const res = await apiClient.patch(`/products/${id}`, data);
    return res.data.data || res.data;
  },

  async delete(id: number) {
    const res = await apiClient.delete(`/products/${id}`);
    return res.data.data || res.data;
  },

  async restore(id: number) {
    const res = await apiClient.patch(`/products/${id}/restore`);
    return res.data.data || res.data;
  },
};

/**
 * Categories API — CRUD + tree
 */
import apiClient from './client';
import type { Category, CreateCategoryRequest, UpdateCategoryRequest } from '@/types/product.types';

export const categoryApi = {
  async getAll() {
    const res = await apiClient.get('/categories');
    return res.data.data || res.data;
  },

  async getTree(): Promise<Category[]> {
    const res = await apiClient.get('/categories/tree');
    return res.data.data || res.data;
  },

  async getById(id: number): Promise<Category> {
    const res = await apiClient.get(`/categories/${id}`);
    return res.data.data || res.data;
  },

  async create(data: CreateCategoryRequest): Promise<Category> {
    const res = await apiClient.post('/categories', data);
    return res.data.data || res.data;
  },

  async update(id: number, data: UpdateCategoryRequest): Promise<Category> {
    const res = await apiClient.patch(`/categories/${id}`, data);
    return res.data.data || res.data;
  },

  async delete(id: number) {
    const res = await apiClient.delete(`/categories/${id}`);
    return res.data.data || res.data;
  },

  async getProducts(id: number, params?: { page?: number; limit?: number; search?: string }) {
    const res = await apiClient.get(`/categories/${id}/products`, { params });
    const d = res.data;
    return { data: d.data || d, meta: d.meta };
  },
};

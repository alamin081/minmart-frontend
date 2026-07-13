/**
 * Category API — Typed Axios calls matching backend contracts exactly
 * Uses shared apiClient from lib/api/client.ts
 */

import apiClient from '@/lib/api/client';
import type {
  Category,
  CategoryTreeNode,
  CategoryBreadcrumb,
  CreateCategoryDto,
  UpdateCategoryDto,
  DeleteCategoryResponse,
} from '../types/category.types';

export const categoryApi = {
  async getTree(): Promise<CategoryTreeNode[]> {
    const res = await apiClient.get('/categories/tree');
    return res.data.data ?? res.data;
  },

  async getById(id: number): Promise<Category> {
    const res = await apiClient.get(`/categories/${id}`);
    return res.data.data ?? res.data;
  },

  async getBreadcrumbs(id: number): Promise<CategoryBreadcrumb[]> {
    const res = await apiClient.get(`/categories/${id}/breadcrumbs`);
    return res.data.data ?? res.data;
  },

  async create(data: CreateCategoryDto): Promise<Category> {
    const res = await apiClient.post('/categories', data);
    return res.data.data ?? res.data;
  },

  async update(id: number, data: UpdateCategoryDto): Promise<Category> {
    const res = await apiClient.patch(`/categories/${id}`, data);
    return res.data.data ?? res.data;
  },

  async delete(id: number): Promise<DeleteCategoryResponse> {
    const res = await apiClient.delete(`/categories/${id}`);
    return res.data.data ?? res.data;
  },

  async uploadImage(id: number, imageType: string, file: File): Promise<Category> {
    const formData = new FormData();
    formData.append('imageType', imageType);
    formData.append('file', file);
    const res = await apiClient.post(`/categories/${id}/images`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return res.data.data ?? res.data;
  },

  async deleteImage(id: number, imageType: string): Promise<{ success: boolean }> {
    const res = await apiClient.delete(`/categories/${id}/images/${imageType}`);
    return res.data;
  },
};

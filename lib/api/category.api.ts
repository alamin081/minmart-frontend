/**
 * ============================================================
 * Category API — CRUD + Tree Structure
 * ============================================================
 */

import apiClient from './client';

// ──────────────────────────────────────────────
// Types
// ──────────────────────────────────────────────

export interface Category {
  id: number;
  name: string;
  slug: string;
  parentId?: number | null;
  image?: string;
  children?: Category[];
  createdAt: string;
}

export interface CreateCategoryRequest {
  name: string;
  slug?: string;
  parentId?: number;
  image?: string;
}

// ──────────────────────────────────────────────
// API Functions
// ──────────────────────────────────────────────

export const categoryApi = {
  async getAll(): Promise<Category[]> {
    const res = await apiClient.get('/categories');
    return res.data;
  },

  async getTree(): Promise<Category[]> {
    const res = await apiClient.get('/categories/tree');
    return res.data;
  },

  async create(data: CreateCategoryRequest): Promise<Category> {
    const res = await apiClient.post('/categories', data);
    return res.data;
  },

  async update(id: number | string, data: Partial<CreateCategoryRequest>): Promise<Category> {
    const res = await apiClient.patch(`/categories/${id}`, data);
    return res.data;
  },

  async delete(id: number | string): Promise<void> {
    await apiClient.delete(`/categories/${id}`);
  },
};

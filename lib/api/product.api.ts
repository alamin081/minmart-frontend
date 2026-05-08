/**
 * ============================================================
 * Product API — CRUD + Filters + Pagination
 * ============================================================
 */

import apiClient from './client';

// ──────────────────────────────────────────────
// Types
// ──────────────────────────────────────────────

export interface ProductImage {
  id: number;
  image_data: {
    type: string;
    data: number[];
  };
}

export interface Product {
  id: number;
  name: string;
  description: string;
  price: string;
  discount_price: string;
  sku: string;
  images: ProductImage[];
  category_id?: number;
  weight?: number;
  status?: 'ACTIVE' | 'INACTIVE';
}

export interface ProductFilters {
  page?: number;
  limit?: number;
  search?: string;
  category_id?: number;
  status?: 'ACTIVE' | 'INACTIVE';
  sort_by?: string;
  sort_order?: 'ASC' | 'DESC';
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface CreateProductRequest {
  name: string;
  description?: string;
  price: number;
  discount_price?: number;
  sku: string;
  category_id: number;
  weight?: number;
  status?: 'ACTIVE' | 'INACTIVE';
  image?: string;
}

// ──────────────────────────────────────────────
// API Functions
// ──────────────────────────────────────────────

export const productApi = {
  async getAll(filters?: ProductFilters): Promise<PaginatedResponse<Product>> {
    const res = await apiClient.get('/products', { params: filters });
    return res.data;
  },

  async getById(id: string | number): Promise<Product> {
    const res = await apiClient.get(`/products/${id}`);
    return res.data;
  },

  async create(data: CreateProductRequest): Promise<Product> {
    const res = await apiClient.post('/products', data);
    return res.data;
  },

  async update(id: string | number, data: Partial<CreateProductRequest>): Promise<Product> {
    const res = await apiClient.patch(`/products/${id}`, data);
    return res.data;
  },

  async delete(id: string | number): Promise<void> {
    await apiClient.delete(`/products/${id}`);
  },
};

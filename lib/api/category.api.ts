/**
 * Categories API — CRUD + tree + optimized page calls
 */
import apiClient from './client';
import type { Category, CreateCategoryRequest, UpdateCategoryRequest, Product } from '@/types/product.types';

export interface PaginatedProducts {
  data: Product[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export interface CategoryPageData {
  category: Category;
  breadcrumb: Category[];
  subcategoryTree: Category[];
  products: PaginatedProducts;
}

export const categoryApi = {
  async getAll() {
    const res = await apiClient.get('/categories');
    return res.data.data || res.data;
  },

  async getTree(includeProductCount = false): Promise<Category[]> {
    const res = await apiClient.get('/categories/tree', {
      params: includeProductCount ? { includeProductCount: 'true' } : undefined,
    });
    return res.data.data || res.data;
  },

  /** Get categories visible in the navigation menu (as tree, filtered server-side) */
  async getMenu(): Promise<Category[]> {
    const res = await apiClient.get('/categories/menu');
    return res.data.data || res.data;
  },

  /** Get categories visible on the homepage (flat list, filtered server-side) */
  async getHomepage(): Promise<Category[]> {
    const res = await apiClient.get('/categories/homepage');
    return res.data.data || res.data;
  },

  /** Get featured categories (flat list, filtered server-side) */
  async getFeatured(): Promise<Category[]> {
    const res = await apiClient.get('/categories/featured');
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

  // Backward compatible method (direct products)
  async getProducts(id: number, params?: { page?: number; limit?: number; search?: string }) {
    const res = await apiClient.get(`/categories/${id}/products`, { params });
    const d = res.data;
    return { data: d.data || d, meta: d.meta };
  },

  // NEW: Get products from category AND all its descendants (slug/id)
  async getProductsByIdOrSlug(
    idOrSlug: string | number,
    params?: {
      page?: number;
      limit?: number;
      sortBy?: string;
      sortOrder?: string;
      minPrice?: number;
      maxPrice?: number;
      inStock?: boolean;
      subCategoryId?: number;
    }
  ): Promise<PaginatedProducts> {
    const res = await apiClient.get(`/categories/${idOrSlug}/all-products`, { params });
    const d = res.data;
    return { data: d.data || d, meta: d.meta };
  },

  // NEW: Category page bootstrap (combines category, breadcrumbs, subcategoryTree, first page products)
  async getPageData(idOrSlug: string | number): Promise<CategoryPageData> {
    const res = await apiClient.get(`/categories/${idOrSlug}/page-data`);
    return res.data.data || res.data;
  },

  // NEW: Breadcrumb lookup by slug or ID
  async getBreadcrumbs(idOrSlug: string | number): Promise<Category[]> {
    const res = await apiClient.get(`/categories/${idOrSlug}/breadcrumbs`);
    return res.data.data || res.data;
  },

  /** Upload a category image (banner, icon, etc.) */
  async uploadImage(id: number, imageType: string, file: File): Promise<Category> {
    const formData = new FormData();
    formData.append('imageType', imageType);
    formData.append('file', file);
    const res = await apiClient.post(`/categories/${id}/images`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return res.data.data || res.data;
  },

  /** Delete a category image by type */
  async deleteImage(id: number, imageType: string): Promise<{ success: boolean }> {
    const res = await apiClient.delete(`/categories/${id}/images/${imageType}`);
    return res.data;
  },
};

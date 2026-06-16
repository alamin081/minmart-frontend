/**
 * Brands API — fetch + create brands for product form
 */
import apiClient from './client';
import type { Brand } from '@/types/product.types';

export interface CreateBrandRequest {
  name: string;
  slug?: string;
  logo_url?: string;
  description?: string;
  website?: string;
  is_active?: boolean;
}

export const brandApi = {
  async getAll(): Promise<Brand[]> {
    const res = await apiClient.get('/brands');
    return res.data.data || res.data;
  },

  async getById(id: number): Promise<Brand> {
    const res = await apiClient.get(`/brands/${id}`);
    return res.data.data || res.data;
  },

  async create(data: CreateBrandRequest): Promise<Brand> {
    const res = await apiClient.post('/brands', data);
    return res.data.data || res.data;
  },
};

/**
 * Reviews API
 */
import apiClient from './client';
import type { Review } from '@/types/global.types';

export const reviewApi = {
  async getByProduct(productId: number, params?: { page?: number; limit?: number }) {
    const res = await apiClient.get(`/reviews/product/${productId}`, { params });
    const d = res.data;
    return { data: d.data || d, meta: d.meta };
  },

  async adminDelete(id: number) {
    const res = await apiClient.delete(`/reviews/${id}/admin`);
    return res.data.data || res.data;
  },
};

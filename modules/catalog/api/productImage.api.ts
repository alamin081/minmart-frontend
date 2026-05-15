/**
 * productImage.api.ts — Product Image API layer
 * Endpoints: upload, list, serve (URL builder), set primary, delete
 */
import { apiClient as api } from '@/lib/api';

const BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';

export const productImageApi = {
  /** Upload image file to a product */
  upload: async (productId: number, file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    const { data } = await api.post(`/product-images/${productId}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data;
  },

  /** Get all image metadata for a product (no binary) */
  getByProduct: async (productId: number) => {
    const { data } = await api.get(`/product-images/${productId}`);
    // Backend wraps response: { success, data: [...images] }
    return data.data || data;
  },

  /** Build URL to serve raw image binary */
  getImageUrl: (imageId: number) => `${BASE_URL}/product-images/file/${imageId}`,

  /** Set image as primary (sort_order=0) */
  setPrimary: async (imageId: number) => {
    const { data } = await api.patch(`/product-images/${imageId}/primary`);
    return data;
  },

  /** Delete image */
  delete: async (imageId: number) => {
    const { data } = await api.delete(`/product-images/${imageId}`);
    return data;
  },
};

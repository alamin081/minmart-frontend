/**
 * Product Images API — Upload, list, delete, reorder
 */
import apiClient from './client';

export const productImageApi = {
  /** Direct URL for <img src> — bypasses Next.js proxy so 302→S3 works */
  getImageUrl(imageId: number): string {
    const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:3000/api/v1';
    return `${backendUrl}/product-images/file/${imageId}`;
  },

  async getByProduct(productId: number) {
    const res = await apiClient.get(`/product-images/${productId}`);
    return res.data.data || res.data;
  },

  async upload(productId: number, file: File) {
    const formData = new FormData();
    formData.append('file', file);
    const res = await apiClient.post(`/product-images/${productId}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return res.data.data || res.data;
  },

  async delete(id: number) {
    const res = await apiClient.delete(`/product-images/${id}`);
    return res.data.data || res.data;
  },

  async reorder(productId: number, imageIds: number[]) {
    const res = await apiClient.patch(`/products/${productId}/images/reorder`, { imageIds });
    return res.data.data || res.data;
  },
};


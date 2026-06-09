/**
 * Variant API — CRUD for product variants
 * Routes aligned with backend: /products/:productId/variants[/:variantId]
 */
import apiClient from './client';
import type { ProductVariant, CreateVariantRequest } from '@/types/product.types';

export const variantApi = {
  async getByProduct(productId: number): Promise<ProductVariant[]> {
    const res = await apiClient.get(`/products/${productId}/variants`);
    return res.data.data || res.data;
  },

  async create(productId: number, data: CreateVariantRequest): Promise<ProductVariant> {
    const res = await apiClient.post(`/products/${productId}/variants`, data);
    return res.data.data || res.data;
  },

  async update(productId: number, variantId: number, data: Partial<CreateVariantRequest>): Promise<ProductVariant> {
    const res = await apiClient.patch(`/products/${productId}/variants/${variantId}`, data);
    return res.data.data || res.data;
  },

  async delete(productId: number, variantId: number) {
    const res = await apiClient.delete(`/products/${productId}/variants/${variantId}`);
    return res.data.data || res.data;
  },

  async setDefault(productId: number, variantId: number): Promise<ProductVariant> {
    const res = await apiClient.patch(`/products/${productId}/variants/${variantId}/set-default`);
    return res.data.data || res.data;
  },

  async checkSku(sku: string): Promise<{ available: boolean }> {
    const res = await apiClient.get('/variants/check-sku', { params: { sku } });
    return res.data.data || res.data;
  },
};


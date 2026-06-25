/**
 * Product Tags API — CRUD for product tags
 */
import apiClient from './client';

export interface TagCount {
  tag: string;
  count: number;
}

export interface ProductTag {
  id: number;
  tag: string;
  created_at: string;
}

export const tagApi = {
  /** Get all unique tags with product counts */
  async getAllTags(): Promise<TagCount[]> {
    const res = await apiClient.get('/products/tags');
    return res.data.data || res.data;
  },

  /** Get tags for a specific product */
  async getProductTags(productId: number): Promise<ProductTag[]> {
    const res = await apiClient.get(`/products/${productId}/tags`);
    return res.data.data || res.data;
  },

  /** Add tags to a product */
  async addTags(productId: number, tags: string[]): Promise<ProductTag[]> {
    const res = await apiClient.post(`/products/${productId}/tags`, { tags });
    return res.data.data || res.data;
  },

  /** Replace all tags on a product */
  async replaceTags(productId: number, tags: string[]): Promise<ProductTag[]> {
    const res = await apiClient.put(`/products/${productId}/tags`, { tags });
    return res.data.data || res.data;
  },

  /** Remove a single tag from a product */
  async removeTag(productId: number, tag: string): Promise<void> {
    await apiClient.delete(`/products/${productId}/tags/${tag}`);
  },
};

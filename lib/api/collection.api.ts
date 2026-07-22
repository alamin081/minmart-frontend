/**
 * Collections API — CRUD + product management
 */
import apiClient from './client';

export interface CollectionProduct {
  id: number;
  display_order: number;
  added_at: string;
  product: any; // Full product object
}

export interface Collection {
  id: number;
  name: string;
  slug: string;
  description?: string;
  type: 'manual' | 'auto';
  rules?: CollectionRules;
  image_url?: string;
  is_active: boolean;
  is_featured: boolean;
  display_order: number;
  last_refreshed_at?: string;
  created_at: string;
  updated_at: string;
  collection_products?: CollectionProduct[];
}

export interface CollectionRules {
  filters?: {
    tags?: string[];
    tagMatch?: 'any' | 'all';
    categories?: number[];
    minRating?: number;
    inStock?: boolean;
    createdAfter?: string;
    hasDiscount?: boolean;
    isFeatured?: boolean;
  };
  sort?: {
    field: 'createdAt' | 'sales' | 'rating' | 'price' | 'name';
    order: 'ASC' | 'DESC';
  };
  limit?: number;
}

export interface CreateCollectionRequest {
  name: string;
  slug?: string;
  description?: string;
  type: 'manual' | 'auto';
  rules?: CollectionRules;
  image_url?: string;
  is_active?: boolean;
  is_featured?: boolean;
  display_order?: number;
}

export interface HomepageCollection {
  id: number;
  name: string;
  slug: string;
  description?: string;
  type: string;
  image_url?: string;
  products: any[];
  total_products: number;
}

export const collectionApi = {
  /** List all active collections */
  async getAll(): Promise<Collection[]> {
    const res = await apiClient.get('/collections');
    return res.data.data || res.data;
  },

  /** List ALL collections for admin (including inactive, with product counts) */
  async getAllForAdmin(): Promise<Collection[]> {
    const res = await apiClient.get('/collections/admin/all');
    return res.data.data || res.data;
  },

  /** Get featured collections */
  async getFeatured(): Promise<Collection[]> {
    const res = await apiClient.get('/collections/featured');
    return res.data.data || res.data;
  },

  /** Get homepage collections (featured + limited products) */
  async getHomepage(limit = 10): Promise<HomepageCollection[]> {
    const res = await apiClient.get('/collections/homepage', { params: { limit } });
    return res.data.data || res.data;
  },

  /** Get single collection by slug */
  async getBySlug(slug: string): Promise<Collection> {
    const res = await apiClient.get(`/collections/${slug}`);
    return res.data.data || res.data;
  },

  /** Create collection (admin) */
  async create(data: CreateCollectionRequest): Promise<Collection> {
    const res = await apiClient.post('/collections', data);
    return res.data.data || res.data;
  },

  /** Update collection (admin) */
  async update(id: number, data: Partial<CreateCollectionRequest>): Promise<Collection> {
    const res = await apiClient.patch(`/collections/${id}`, data);
    return res.data.data || res.data;
  },

  /** Delete collection (admin) */
  async delete(id: number): Promise<void> {
    await apiClient.delete(`/collections/${id}`);
  },

  /** Add products to manual collection */
  async addProducts(id: number, productIds: number[]): Promise<any> {
    const res = await apiClient.post(`/collections/${id}/products`, { product_ids: productIds });
    return res.data.data || res.data;
  },

  /** Remove product from manual collection */
  async removeProduct(id: number, productId: number): Promise<void> {
    await apiClient.delete(`/collections/${id}/products/${productId}`);
  },

  /** Reorder products */
  async reorderProducts(id: number, items: { product_id: number; display_order: number }[]): Promise<void> {
    await apiClient.put(`/collections/${id}/products/order`, { items });
  },

  /** Refresh auto collection (run rules) */
  async refresh(id: number): Promise<{ added: number; removed: number }> {
    const res = await apiClient.post(`/collections/${id}/refresh`);
    return res.data.data || res.data;
  },

  /** Upload image for collection */
  async uploadImage(id: number, file: File): Promise<Collection> {
    const formData = new FormData();
    formData.append('image', file);
    const res = await apiClient.post(`/collections/${id}/image`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return res.data.data || res.data;
  },

  /** Remove image from collection */
  async removeImage(id: number): Promise<Collection> {
    const res = await apiClient.delete(`/collections/${id}/image`);
    return res.data.data || res.data;
  },
};

/**
 * Promo Banners API — Admin CRUD, public queries, bulk actions, reorder
 */
import apiClient from './client';
import type {
  PromoBanner,
  PromoBannerQueryParams,
  PaginatedBannerResponse,
  BulkBannerActionRequest,
  ReorderBannersRequest,
  PlacementZone,
} from '@/types/promo-banner.types';

export const promoBannerApi = {
  // ─── Admin CRUD ───────────────────────────────────────────────

  /** Admin: list banners with search, filter, pagination */
  async getAdminList(params?: PromoBannerQueryParams): Promise<PaginatedBannerResponse> {
    const res = await apiClient.get('/promo-banners/admin', { params });
    // ResponseInterceptor wraps as { success, data: [...], meta: {...} }
    return {
      data: res.data.data || [],
      meta: res.data.meta || { total: 0, page: 1, limit: 10, totalPages: 1 },
    };
  },

  /** Admin: get single banner by ID */
  async getById(id: number): Promise<PromoBanner> {
    const res = await apiClient.get(`/promo-banners/admin/${id}`);
    return res.data.data || res.data;
  },

  /** Admin: create banner (multipart/form-data with optional image) */
  async create(formData: FormData): Promise<PromoBanner> {
    const res = await apiClient.post('/promo-banners', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return res.data.data || res.data;
  },

  /** Admin: update banner (multipart/form-data with optional image) */
  async update(id: number, formData: FormData): Promise<PromoBanner> {
    const res = await apiClient.patch(`/promo-banners/${id}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return res.data.data || res.data;
  },

  /** Admin: soft delete banner */
  async delete(id: number): Promise<void> {
    await apiClient.delete(`/promo-banners/${id}`);
  },

  /** Admin: restore soft-deleted banner */
  async restore(id: number): Promise<PromoBanner> {
    const res = await apiClient.patch(`/promo-banners/${id}/restore`);
    return res.data.data || res.data;
  },

  // ─── Image Operations ─────────────────────────────────────────

  /** Admin: upload/replace image for a banner */
  async uploadImage(id: number, file: File): Promise<PromoBanner> {
    const formData = new FormData();
    formData.append('image', file);
    const res = await apiClient.post(`/promo-banners/${id}/image`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return res.data.data || res.data;
  },

  /** Admin: remove image from banner */
  async removeImage(id: number): Promise<PromoBanner> {
    const res = await apiClient.delete(`/promo-banners/${id}/image`);
    return res.data.data || res.data;
  },

  // ─── Bulk Actions ─────────────────────────────────────────────

  /** Admin: bulk enable/disable/delete banners */
  async bulkAction(data: BulkBannerActionRequest): Promise<{ affected: number }> {
    const res = await apiClient.post('/promo-banners/bulk', data);
    return res.data.data || res.data;
  },

  // ─── Reorder ──────────────────────────────────────────────────

  /** Admin: reorder banners within a placement zone */
  async reorder(data: ReorderBannersRequest): Promise<void> {
    await apiClient.put('/promo-banners/reorder', data);
  },

  // ─── Public ───────────────────────────────────────────────────

  /** Public: get all active banners grouped by zone */
  async getAllActive(): Promise<Record<string, PromoBanner[]>> {
    const res = await apiClient.get('/promo-banners/public');
    return res.data.data || res.data;
  },

  /** Public: get active banners for a specific zone */
  async getActiveByZone(zone: PlacementZone): Promise<PromoBanner[]> {
    const res = await apiClient.get(`/promo-banners/public/${zone}`);
    return res.data.data || res.data;
  },
};

import apiClient from './client';
import type {
  HomepageLayoutConfig,
  UpdateLayoutConfigRequest,
} from '@/types/homepage-layout.types';

export const homepageLayoutApi = {
  /** Public: Retrieve active layout configurations */
  async getAllPublic(): Promise<HomepageLayoutConfig[]> {
    const res = await apiClient.get('/homepage-layouts/public');
    return res.data.data || res.data;
  },

  /** Admin: Retrieve all configurations (both active and inactive) */
  async getAllAdmin(): Promise<HomepageLayoutConfig[]> {
    const res = await apiClient.get('/homepage-layouts/admin');
    return res.data.data || res.data;
  },

  /** Admin: Get single layout configuration by ID */
  async getByIdAdmin(id: number): Promise<HomepageLayoutConfig> {
    const res = await apiClient.get(`/homepage-layouts/admin/${id}`);
    return res.data.data || res.data;
  },

  /** Admin: Update layout configuration */
  async update(id: number, data: UpdateLayoutConfigRequest): Promise<HomepageLayoutConfig> {
    const res = await apiClient.patch(`/homepage-layouts/${id}`, data);
    return res.data.data || res.data;
  },
};

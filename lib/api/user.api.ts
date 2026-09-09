/**
 * Users API — Admin user management
 */
import apiClient from './client';
import type { User, UpdateProfileRequest, UpdateUserStatusRequest, UpdateUserRoleRequest, UserFilterQuery } from '@/types/user.types';

export const userApi = {
  async getAll(params?: UserFilterQuery) {
    const res = await apiClient.get('/users', { params });
    const d = res.data;
    return { data: d.data || d, meta: d.meta };
  },

  async getById(id: number) {
    const res = await apiClient.get(`/users/${id}`);
    return res.data.data || res.data;
  },

  async getProfile(): Promise<User> {
    const res = await apiClient.get('/users/profile');
    return res.data.data || res.data;
  },

  async updateProfile(data: UpdateProfileRequest): Promise<User> {
    const res = await apiClient.patch('/users/profile', data);
    return res.data.data || res.data;
  },

  async updateStatus(id: number, data: UpdateUserStatusRequest) {
    const res = await apiClient.patch(`/users/${id}/status`, data);
    return res.data.data || res.data;
  },

  async updateRole(id: number, data: UpdateUserRoleRequest) {
    const res = await apiClient.patch(`/users/${id}/role`, data);
    return res.data.data || res.data;
  },

  async anonymizeUser(id: number) {
    const res = await apiClient.delete(`/users/${id}/anonymize`);
    return res.data.data || res.data;
  },
};

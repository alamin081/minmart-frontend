/**
 * Users API — Admin user management
 */
import apiClient from './client';
import type { User, UpdateProfileRequest, UpdateUserStatusRequest, UpdateUserRoleRequest, UserFilterQuery } from '@/types/user.types';
import type { CustomersPage, CustomerStats, CustomerAddress } from '@/modules/users/types';

export const userApi = {
  async getAll(params?: UserFilterQuery): Promise<CustomersPage> {
    const res = await apiClient.get('/users', { params });
    const d = res.data;
    return { data: d.data || d, meta: d.meta };
  },

  /**
   * Order statistics for one customer (Admin / Manager / Super Admin).
   *
   * The money figures count DELIVERED orders only, so they agree with
   * the Orders dashboard; see CustomerStats for the full contract.
   */
  async getStats(id: number): Promise<CustomerStats> {
    const res = await apiClient.get(`/users/${id}/stats`);
    return res.data.data || res.data;
  },

  /**
   * A customer's saved addresses (Admin / Super Admin).
   *
   * Distinct from the self-scoped /user-addresses endpoint, which
   * reads the caller's own addresses from their token.
   */
  async getAddresses(id: number): Promise<CustomerAddress[]> {
    const res = await apiClient.get(`/users/${id}/addresses`);
    return res.data.data || res.data;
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

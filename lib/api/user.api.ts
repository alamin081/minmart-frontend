/**
 * ============================================================
 * User API — Profile, Admin User Management
 * ============================================================
 */

import apiClient from './client';

// ──────────────────────────────────────────────
// Types
// ──────────────────────────────────────────────

export type UserRole = 'SUPER_ADMIN' | 'ADMIN' | 'MANAGER' | 'USER' | 'DELIVERY_AGENT';

export interface User {
  id: number;
  name: string;
  email: string;
  phone?: string;
  role: UserRole;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface UpdateProfileRequest {
  name?: string;
  phone?: string;
  email?: string;
}

export interface UpdateUserRoleRequest {
  role: UserRole;
}

// ──────────────────────────────────────────────
// API Functions
// ──────────────────────────────────────────────

export const userApi = {
  async getProfile(): Promise<User> {
    const res = await apiClient.get('/users/profile');
    return res.data;
  },

  async updateProfile(data: UpdateProfileRequest): Promise<User> {
    const res = await apiClient.patch('/users/profile', data);
    return res.data;
  },

  /** Admin only */
  async getAll(): Promise<User[]> {
    const res = await apiClient.get('/users');
    return res.data;
  },

  /** Admin only */
  async getById(id: number | string): Promise<User> {
    const res = await apiClient.get(`/users/${id}`);
    return res.data;
  },

  /** Admin only */
  async updateRole(id: number | string, data: UpdateUserRoleRequest): Promise<User> {
    const res = await apiClient.patch(`/users/${id}/role`, data);
    return res.data;
  },

  /** Admin only */
  async deactivate(id: number | string): Promise<void> {
    await apiClient.patch(`/users/${id}/deactivate`);
  },
};

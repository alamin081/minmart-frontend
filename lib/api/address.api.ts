/**
 * Customer Addresses API — self-scoped /addresses CRUD
 */
import apiClient from './client';
import type {
  UserAddress,
  CreateUserAddressRequest,
  UpdateUserAddressRequest,
} from '@/types/address.types';

export const addressApi = {
  async getAll(): Promise<UserAddress[]> {
    const res = await apiClient.get('/addresses');
    const data = res.data?.data ?? res.data;
    return Array.isArray(data) ? data : [];
  },

  async create(data: CreateUserAddressRequest): Promise<UserAddress> {
    const res = await apiClient.post('/addresses', data);
    return res.data?.data ?? res.data;
  },

  async update(id: number, data: UpdateUserAddressRequest): Promise<UserAddress> {
    const res = await apiClient.patch(`/addresses/${id}`, data);
    return res.data?.data ?? res.data;
  },

  async setDefault(id: number): Promise<UserAddress> {
    const res = await apiClient.patch(`/addresses/${id}/default`);
    return res.data?.data ?? res.data;
  },

  async remove(id: number): Promise<void> {
    await apiClient.delete(`/addresses/${id}`);
  },
};

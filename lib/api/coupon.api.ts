/**
 * Coupons API — CRUD + validate
 */
import apiClient from './client';
import type { Coupon, CreateCouponRequest, UpdateCouponRequest, ValidateCouponRequest, ValidateCouponResponse } from '@/types/coupon.types';

export const couponApi = {
  async getAll() {
    const res = await apiClient.get('/coupons');
    return res.data.data || res.data;
  },

  async create(data: CreateCouponRequest): Promise<Coupon> {
    const res = await apiClient.post('/coupons', data);
    return res.data.data || res.data;
  },

  async update(id: number, data: UpdateCouponRequest): Promise<Coupon> {
    const res = await apiClient.patch(`/coupons/${id}`, data);
    return res.data.data || res.data;
  },

  async delete(id: number) {
    const res = await apiClient.delete(`/coupons/${id}`);
    return res.data.data || res.data;
  },

  async validate(data: ValidateCouponRequest): Promise<ValidateCouponResponse> {
    const res = await apiClient.post('/coupons/validate', data);
    return res.data.data || res.data;
  },
};

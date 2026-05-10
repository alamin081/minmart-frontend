/**
 * Payments API
 */
import apiClient from './client';
import type { Payment } from '@/types/global.types';

export const paymentApi = {
  async getByOrder(orderId: number): Promise<Payment> {
    const res = await apiClient.get(`/payments/order/${orderId}`);
    return res.data.data || res.data;
  },
};

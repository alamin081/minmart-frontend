/**
 * Delivery API
 */
import apiClient from './client';
import type { Delivery, AssignDeliveryRequest } from '@/types/global.types';

export const deliveryApi = {
  async assignAgent(data: AssignDeliveryRequest): Promise<Delivery> {
    const res = await apiClient.post('/deliveries/assign', data);
    return res.data.data || res.data;
  },

  async getByOrder(orderId: number): Promise<Delivery> {
    const res = await apiClient.get(`/deliveries/order/${orderId}`);
    return res.data.data || res.data;
  },
};

/**
 * ============================================================
 * Delivery API — Assignment + Agent Lifecycle
 * ============================================================
 */

import apiClient from './client';

// ──────────────────────────────────────────────
// Types
// ──────────────────────────────────────────────

export type DeliveryStatus =
  | 'ASSIGNED'
  | 'ACCEPTED'
  | 'PICKED_UP'
  | 'IN_TRANSIT'
  | 'DELIVERED'
  | 'FAILED';

export interface Delivery {
  id: number;
  orderId: number;
  agentId: number;
  status: DeliveryStatus;
  assignedAt: string;
  pickedUpAt?: string;
  deliveredAt?: string;
}

export interface AssignDeliveryRequest {
  orderId: number;
  agentId: number;
}

// ──────────────────────────────────────────────
// API Functions
// ──────────────────────────────────────────────

export const deliveryApi = {
  async assign(data: AssignDeliveryRequest): Promise<Delivery> {
    const res = await apiClient.post('/deliveries/assign', data);
    return res.data;
  },

  async accept(id: number | string): Promise<Delivery> {
    const res = await apiClient.patch(`/deliveries/${id}/accept`);
    return res.data;
  },

  async pickup(id: number | string): Promise<Delivery> {
    const res = await apiClient.patch(`/deliveries/${id}/pickup`);
    return res.data;
  },

  async deliver(id: number | string): Promise<Delivery> {
    const res = await apiClient.patch(`/deliveries/${id}/deliver`);
    return res.data;
  },

  async getMyDeliveries(): Promise<Delivery[]> {
    const res = await apiClient.get('/deliveries/my');
    return res.data;
  },
};

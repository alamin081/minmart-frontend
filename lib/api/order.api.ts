/**
 * ============================================================
 * Order API — Create, Track, Cancel, Admin Status Updates
 * ============================================================
 * Order State Machine:
 * PENDING → CONFIRMED → PROCESSING → OUT_FOR_DELIVERY → DELIVERED
 *                                                      → CANCELLED
 * ============================================================
 */

import apiClient from './client';

// ──────────────────────────────────────────────
// Types
// ──────────────────────────────────────────────

export type OrderStatus =
  | 'PENDING'
  | 'CONFIRMED'
  | 'PROCESSING'
  | 'OUT_FOR_DELIVERY'
  | 'DELIVERED'
  | 'CANCELLED';

export interface OrderItem {
  productId: number;
  quantity: number;
  price?: number;
}

export interface CreateOrderRequest {
  items: OrderItem[];
  shippingAddressId?: number;
  paymentMethod?: string;
  notes?: string;
}

export interface Order {
  id: number;
  userId: number;
  status: OrderStatus;
  totalAmount: number;
  items: OrderItem[];
  shippingAddress?: unknown;
  payment?: unknown;
  createdAt: string;
  updatedAt: string;
}

// ──────────────────────────────────────────────
// API Functions
// ──────────────────────────────────────────────

export const orderApi = {
  async create(data: CreateOrderRequest): Promise<Order> {
    const res = await apiClient.post('/orders', data);
    return res.data;
  },

  async getMyOrders(): Promise<Order[]> {
    const res = await apiClient.get('/orders/my');
    return res.data;
  },

  async getById(id: string | number): Promise<Order> {
    const res = await apiClient.get(`/orders/${id}`);
    return res.data;
  },

  async updateStatus(id: string | number, status: OrderStatus): Promise<Order> {
    const res = await apiClient.patch(`/orders/${id}/status`, { status });
    return res.data;
  },

  async cancel(id: string | number): Promise<Order> {
    const res = await apiClient.post(`/orders/${id}/cancel`);
    return res.data;
  },
};

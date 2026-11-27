/**
 * Orders API
 */
import apiClient from './client';
import type { Order, OrderInvoice, UpdateOrderStatusRequest, CancelOrderRequest } from '@/types/order.types';
import type { PaginationMeta } from '@/types/api.types';
import type { OrderFilters } from '@/modules/orders/types';

export interface CreateOrderPayload {
  items: { product_id: number; variant_id: number; quantity: number }[];
  address_id?: number;
  shipping_name?: string;
  shipping_address?: string;
  shipping_area?: string;
  shipping_city?: string;
  shipping_phone?: string;
  shipping_email?: string;
  payment_method?: string;
  coupon_code?: string;
  notes?: string;
}

export function generateIdempotencyKey(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `mm-${Date.now()}-${Math.random().toString(36).slice(2, 12)}`;
}

export const orderApi = {
  /**
   * Admin/Manager order list.
   *
   * `params` is typed as OrderFilters because the backend runs with
   * forbidNonWhitelisted: any key outside OrderQueryDto is a 400, not a
   * silently ignored extra.
   */
  async getAll(params?: OrderFilters): Promise<{ data: Order[]; meta?: PaginationMeta }> {
    const res = await apiClient.get('/orders', { params });
    const d = res.data;
    return { data: d.data || d, meta: d.meta };
  },

  async getMyOrders(params?: { page?: number; limit?: number }): Promise<{ data: Order[]; meta?: PaginationMeta }> {
    const res = await apiClient.get('/orders/my', { params });
    const d = res.data;
    return { data: d.data || d, meta: d.meta };
  },

  async getById(id: number): Promise<Order> {
    const res = await apiClient.get(`/orders/${id}`);
    return res.data.data || res.data;
  },

  async getInvoice(id: number): Promise<OrderInvoice> {
    const res = await apiClient.get(`/orders/${id}/invoice`);
    return res.data.data || res.data;
  },

  async updateStatus(id: number, data: UpdateOrderStatusRequest): Promise<Order> {
    const res = await apiClient.patch(`/orders/${id}/status`, data);
    return res.data.data || res.data;
  },

  async cancel(id: number, data?: CancelOrderRequest): Promise<Order> {
    const res = await apiClient.post(`/orders/${id}/cancel`, data || {});
    return res.data.data || res.data;
  },

  async create(
    data: CreateOrderPayload,
    options?: { idempotencyKey?: string },
  ): Promise<Order> {
    const res = await apiClient.post(
      '/orders',
      data,
      options?.idempotencyKey
        ? { headers: { 'Idempotency-Key': options.idempotencyKey } }
        : undefined,
    );
    return res.data.data || res.data;
  },
};

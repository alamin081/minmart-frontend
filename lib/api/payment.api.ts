/**
 * ============================================================
 * Payment API — SSLCommerz Integration
 * ============================================================
 */

import apiClient from './client';

// ──────────────────────────────────────────────
// Types
// ──────────────────────────────────────────────

export interface PaymentInitResponse {
  gatewayUrl: string;
  transactionId: string;
}

export interface PaymentCallbackData {
  tran_id: string;
  val_id: string;
  amount: string;
  card_type: string;
  store_amount: string;
  bank_tran_id: string;
  status: string;
  [key: string]: unknown;
}

export interface Payment {
  id: number;
  orderId: number;
  transactionId: string;
  amount: number;
  status: 'PENDING' | 'SUCCESS' | 'FAILED' | 'CANCELLED';
  method: string;
  createdAt: string;
}

// ──────────────────────────────────────────────
// API Functions
// ──────────────────────────────────────────────

export const paymentApi = {
  async initiate(orderId: number | string): Promise<PaymentInitResponse> {
    const res = await apiClient.post(`/payments/initiate/${orderId}`);
    return res.data;
  },

  async success(data: PaymentCallbackData): Promise<Payment> {
    const res = await apiClient.post('/payments/success', data);
    return res.data;
  },

  async fail(data: PaymentCallbackData): Promise<Payment> {
    const res = await apiClient.post('/payments/fail', data);
    return res.data;
  },

  async cancel(data: PaymentCallbackData): Promise<Payment> {
    const res = await apiClient.post('/payments/cancel', data);
    return res.data;
  },

  async getByOrder(orderId: number | string): Promise<Payment> {
    const res = await apiClient.get(`/payments/order/${orderId}`);
    return res.data;
  },
};

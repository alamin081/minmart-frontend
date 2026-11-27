/**
 * Order types matching backend entities
 */

import type { PaymentStatus } from './api.types';

export type OrderStatus = 'PENDING' | 'CONFIRMED' | 'PROCESSING' | 'OUT_FOR_DELIVERY' | 'DELIVERED' | 'CANCELLED';

export interface Order {
  id: number;
  order_number: string;
  user_id: number;
  status: OrderStatus;
  total_amount: number;
  discount_amount: number;
  delivery_charge: number;
  final_amount: number;
  shipping_address: string;
  shipping_phone: string;
  shipping_email?: string;
  payment_method: string;
  coupon_code?: string;
  notes?: string;
  cancelled_reason?: string;
  created_at: string;
  updated_at: string;
  user?: { id: number; full_name: string; phone: string; email?: string };
  items?: OrderItem[];
  status_history?: OrderStatusHistory[];
  /**
   * Payment record for this order, joined by the backend.
   *
   * `null` means no payments row exists — every COD order, since order
   * creation never writes one. That is NOT the same as a PENDING
   * payment, which means an SSLCommerz session was opened and has not
   * completed. Render the two differently; never show a missing payment
   * as paid.
   *
   * `undefined` on responses from endpoints that do not join payment.
   *
   * Only these fields are sent: gateway_response and gateway_url are
   * deliberately withheld from list and detail payloads.
   */
  payment?: OrderPayment | null;
}

/** The payment fields the orders API exposes. */
export interface OrderPayment {
  id: number;
  status: PaymentStatus;
  transaction_id: string | null;
  payment_method: string | null;
  paid_at: string | null;
}

export interface OrderItem {
  id: number;
  order_id: number;
  product_id: number;
  product_name: string;
  quantity: number;
  unit_price: number;
  total_price: number;
  product?: { id: number; name: string; images?: unknown[] };
}

export interface OrderStatusHistory {
  id: number;
  order_id: number;
  from_status?: OrderStatus;
  to_status: OrderStatus;
  note?: string;
  created_at: string;
  changed_by?: { id: number; full_name: string };
}

export interface UpdateOrderStatusRequest {
  status: OrderStatus;
  note?: string;
}

export interface CancelOrderRequest {
  reason?: string;
}

export interface OrderInvoiceItem {
  product_name: string;
  product_slug: string;
  product_image_url: string | null;
  variant_name: string | null;
  variant_sku: string;
  variant_unit: string | null;
  variant_quantity: number | null;
  quantity: number;
  unit_price: number;
  compare_at_price: number | null;
  discount_applied: number;
  tax_amount: number;
  total_price: number;
}

export interface OrderInvoice {
  invoice_number: string;
  order_number: string;
  order_date: string;
  order_status: OrderStatus;
  customer: {
    id: number;
    name: string;
    email: string | null;
    phone: string;
  } | null;
  shipping: {
    address: string;
    phone: string;
    email: string | null;
  };
  items: OrderInvoiceItem[];
  pricing: {
    subtotal: number;
    discount: number;
    tax: number;
    delivery_charge: number;
    total: number;
  };
  payment: {
    method: string;
    coupon_code: string | null;
  };
  notes: string | null;
}


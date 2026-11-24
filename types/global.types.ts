/**
 * Payment, Delivery, Review, Notification types
 */
import type { PaymentStatus, DeliveryStatus } from './api.types';

// ── Payment ─────────────────────────────────
export interface Payment {
  id: number;
  order_id: number;
  transaction_id: string;
  amount: number;
  currency: string;
  status: PaymentStatus;
  payment_method?: string;
  gateway_response?: any;
  gateway_url?: string;
  paid_at?: string;
  created_at: string;
}

// ── Delivery ────────────────────────────────
export interface Delivery {
  id: number;
  order_id: number;
  agent_id: number;
  status: DeliveryStatus;
  assigned_at?: string;
  accepted_at?: string;
  picked_up_at?: string;
  delivered_at?: string;
  notes?: string;
  created_at: string;
  updated_at: string;
  agent?: { id: number; full_name: string; phone: string };
  order?: { id: number; order_number: string; shipping_address: string };
}

export interface AssignDeliveryRequest {
  order_id: number;
  agent_id: number;
}

// ── Review ──────────────────────────────────
export interface Review {
  id: number;
  user_id: number;
  product_id: number;
  rating: number;
  comment?: string;
  created_at: string;
  updated_at: string;
  user?: { id: number; full_name: string; avatar_url?: string };
  product?: { id: number; name: string };
}

// ── Notification ────────────────────────────
export interface Notification {
  id: number;
  user_id: number;
  type: string;
  title: string;
  message: string;
  is_read: boolean;
  data?: any;
  created_at: string;
}

// ── Analytics ───────────────────────────────
export interface RevenueAnalytics {
  total_revenue: number;
  pending_revenue: number;
  total_orders: number;
  total_users: number;
  total_products: number;
}

export interface SalesDataPoint {
  date: string;
  total_orders: number;
  revenue: number;
}

export interface OrderStatusCount {
  status: string;
  count: number;
}

/**
 * GET /admin/analytics/orders/today
 *
 * The business day is the Asia/Dhaka calendar day, resolved on the
 * backend. The range fields say exactly which UTC window was counted —
 * the frontend must not recompute that boundary.
 */
export interface TodayOrdersSummary {
  timezone: string;
  date: string;
  range_start: string;
  range_end: string;
  total_orders: number;
  /** Excludes CANCELLED orders. */
  total_revenue: number;
}

export interface TopProduct {
  product_id: number;
  product_name: string;
  total_sold: number;
  total_revenue: number;
}

export interface LowStockProduct {
  id: number;
  name: string;
  sku: string;
  stock: number;
  reserved_stock: number;
  low_stock_threshold: number;
}

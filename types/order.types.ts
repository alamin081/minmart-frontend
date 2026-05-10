/**
 * Order types matching backend entities
 */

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
}

export interface OrderItem {
  id: number;
  order_id: number;
  product_id: number;
  product_name: string;
  quantity: number;
  unit_price: number;
  total_price: number;
  product?: { id: number; name: string; images?: any[] };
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

/**
 * ============================================================
 * Order Types — Order domain types
 * ============================================================
 */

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

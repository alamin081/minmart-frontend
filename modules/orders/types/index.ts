/**
 * ============================================================
 * Orders module — types
 * ============================================================
 *
 * Mirrors the backend contract exactly. `Order` and `OrderPayment`
 * stay in types/order.types.ts (shared with the storefront); this file
 * adds the admin list/filter shapes.
 */

import type { Order, OrderStatus } from '@/types/order.types';
import type { PaymentStatus, PaginationMeta } from '@/types/api.types';

/**
 * Values the backend accepts for payment_status.
 *
 * `NONE` is a sentinel, not a PaymentStatus: it selects orders with no
 * payments row at all, which is every COD order. It is NOT the same as
 * PENDING, which means an SSLCommerz session was opened and has not
 * completed. The two must never be collapsed.
 */
export const PAYMENT_STATUS_NONE = 'NONE' as const;

export type PaymentStatusFilter = PaymentStatus | typeof PAYMENT_STATUS_NONE;

/**
 * Query accepted by GET /orders.
 *
 * Every key here is whitelisted by the backend OrderQueryDto. The API
 * runs with forbidNonWhitelisted, so sending anything else is a 400 —
 * do not add a field here without adding it there first.
 */
export interface OrderFilters {
  page?: number;
  /** Backend caps this at 100. */
  limit?: number;
  search?: string;
  status?: OrderStatus;
  payment_status?: PaymentStatusFilter;
  /** Asia/Dhaka calendar date, YYYY-MM-DD. */
  start_date?: string;
  /** Asia/Dhaka calendar date, YYYY-MM-DD. Inclusive of the whole day. */
  end_date?: string;
  /**
   * Restrict the list to one customer. Admin-only, like the rest of
   * this endpoint — it is how the Customers detail page loads an order
   * history, instead of a second endpoint.
   */
  user_id?: number;
  sortBy?: string;
  sortOrder?: 'ASC' | 'DESC';
}

/** Shape of GET /orders. */
export interface OrdersPage {
  data: Order[];
  meta?: PaginationMeta;
}

/** Options offered in the order-status filter. */
export const ORDER_STATUS_OPTIONS: ReadonlyArray<{ value: OrderStatus; label: string }> = [
  { value: 'PENDING', label: 'Pending' },
  { value: 'CONFIRMED', label: 'Confirmed' },
  { value: 'PROCESSING', label: 'Processing' },
  { value: 'OUT_FOR_DELIVERY', label: 'Out for delivery' },
  // DELIVERED is the real database status; "Completed" is only a label.
  // There is no COMPLETED status in the backend enum.
  { value: 'DELIVERED', label: 'Completed' },
  { value: 'CANCELLED', label: 'Cancelled' },
];

/** Options offered in the payment-status filter. */
export const PAYMENT_STATUS_OPTIONS: ReadonlyArray<{
  value: PaymentStatusFilter;
  label: string;
}> = [
  { value: PAYMENT_STATUS_NONE, label: 'No payment (COD)' },
  { value: 'PENDING', label: 'Pending' },
  { value: 'SUCCESS', label: 'Successful' },
  { value: 'FAILED', label: 'Failed' },
  { value: 'CANCELLED', label: 'Cancelled' },
  { value: 'REFUNDED', label: 'Refunded' },
];

const ORDER_STATUS_VALUES = ORDER_STATUS_OPTIONS.map((o) => o.value);
const PAYMENT_STATUS_VALUES = PAYMENT_STATUS_OPTIONS.map((o) => o.value);

/** Narrow an untrusted string (e.g. from the URL) to an OrderStatus. */
export function toOrderStatus(value: string | null): OrderStatus | undefined {
  return value && (ORDER_STATUS_VALUES as string[]).includes(value)
    ? (value as OrderStatus)
    : undefined;
}

/** Narrow an untrusted string to a payment-status filter value. */
export function toPaymentStatusFilter(value: string | null): PaymentStatusFilter | undefined {
  return value && (PAYMENT_STATUS_VALUES as string[]).includes(value)
    ? (value as PaymentStatusFilter)
    : undefined;
}

/** Narrow an untrusted string to a YYYY-MM-DD calendar date. */
export function toCalendarDate(value: string | null): string | undefined {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return undefined;
  const [y, m, d] = value.split('-').map(Number);
  const probe = new Date(Date.UTC(y, m - 1, d));
  const real =
    probe.getUTCFullYear() === y && probe.getUTCMonth() === m - 1 && probe.getUTCDate() === d;
  return real ? value : undefined;
}

/** The label shown for an order status. DELIVERED reads as "Completed". */
export function orderStatusLabel(status: OrderStatus): string {
  return ORDER_STATUS_OPTIONS.find((o) => o.value === status)?.label ?? status;
}

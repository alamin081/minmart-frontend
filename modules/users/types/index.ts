/**
 * ============================================================
 * Users module — types
 * ============================================================
 *
 * Mirrors the backend contract exactly. `User` stays in
 * types/user.types.ts (shared with auth and the Super Admin user
 * management screen); this file adds the customer-facing shapes.
 */

import type { User, UserFilterQuery } from '@/types/user.types';
import type { AccountStatus, UserRole, PaginationMeta } from '@/types/api.types';

/**
 * A customer, as the Customers screens see one.
 *
 * `password`, `refresh_token` and the reset-token columns are
 * `select: false` on the backend entity, so they never reach a
 * response. Pinning them to `never` here makes it a compile error for
 * one to be introduced into this payload from the frontend side too.
 */
export type Customer = User & {
  password?: never;
  refresh_token?: never;
  password_reset_token?: never;
  password_reset_expires?: never;
};

/**
 * Shape of GET /users/:id/stats.
 *
 * The money figures and the counts answer different questions and must
 * not be reconciled against each other:
 *
 *   - `total_spent` counts DELIVERED orders only — revenue is
 *     recognised on delivery, which is what the Orders dashboard
 *     reports, so the same customer shows the same number in both.
 *   - `pending_amount` is the value still in flight (PENDING,
 *     CONFIRMED, PROCESSING, OUT_FOR_DELIVERY).
 *   - `total_orders` counts every order ever placed, cancelled ones
 *     included, with `cancelled_orders` broken out.
 *
 * So `total_orders` is NOT `total_spent / average_order_value`; the
 * average is per delivered order.
 */
export interface CustomerStats {
  total_orders: number;
  cancelled_orders: number;
  total_spent: number;
  average_order_value: number;
  pending_amount: number;
  /** ISO timestamp of the oldest non-cancelled order, or null. */
  first_order_at: string | null;
  /** ISO timestamp of the newest non-cancelled order, or null. */
  last_order_at: string | null;
}

/** Shape of GET /users/:id/addresses. */
export interface CustomerAddress {
  id: number;
  label: string;
  full_name?: string | null;
  phone?: string | null;
  address_line1: string;
  address_line2?: string | null;
  city?: string | null;
  area?: string | null;
  postal_code?: string | null;
  division?: string | null;
  formatted_address?: string | null;
  is_default: boolean;
  created_at?: string;
  updated_at?: string;
}

/**
 * Query accepted by GET /users.
 *
 * Deliberately the same type the shared user API already takes, rather
 * than a parallel shape that could drift from it. The backend runs with
 * forbidNonWhitelisted, so any key outside UserQueryDto is a 400 — do
 * not add a field here without adding it there first.
 */
export type CustomerFilters = UserFilterQuery;

/** Shape of GET /users. */
export interface CustomersPage {
  data: Customer[];
  meta?: PaginationMeta;
}

/**
 * The Customers screens are a view of one role and never vary it.
 *
 * It is applied when the query is built, never read from the URL and
 * never surfaced as a control, so there is no way to turn a Customers
 * page into a staff listing by editing the address bar.
 */
export const CUSTOMER_ROLE: UserRole = 'USER';

/** Options offered in the account-status filter. */
export const ACCOUNT_STATUS_OPTIONS: ReadonlyArray<{ value: AccountStatus; label: string }> = [
  { value: 'ACTIVE', label: 'Active' },
  { value: 'INACTIVE', label: 'Inactive' },
  { value: 'SUSPENDED', label: 'Suspended' },
];

const ACCOUNT_STATUS_VALUES = ACCOUNT_STATUS_OPTIONS.map((o) => o.value);

/** Narrow an untrusted string (e.g. from the URL) to an AccountStatus. */
export function toAccountStatus(value: string | null): AccountStatus | undefined {
  return value && (ACCOUNT_STATUS_VALUES as string[]).includes(value)
    ? (value as AccountStatus)
    : undefined;
}

/** Read a positive integer from the URL, falling back when nonsense. */
export function toPositiveInt(value: string | null, fallback: number, max?: number): number {
  const n = Number(value);
  if (!Number.isInteger(n) || n < 1) return fallback;
  return max ? Math.min(n, max) : n;
}

/** Tabs on the customer detail page. */
export const CUSTOMER_TABS = ['orders', 'addresses', 'profile'] as const;

export type CustomerTab = (typeof CUSTOMER_TABS)[number];

/** Narrow an untrusted string to a detail tab; anything else is Orders. */
export function toCustomerTab(value: string | null): CustomerTab {
  return value && (CUSTOMER_TABS as readonly string[]).includes(value)
    ? (value as CustomerTab)
    : 'orders';
}

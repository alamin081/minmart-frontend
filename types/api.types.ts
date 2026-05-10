/**
 * Shared API types — pagination, response wrappers, enums
 */

// ── Pagination ─────────────────────────────────
export interface PaginationQuery {
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'ASC' | 'DESC';
  search?: string;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  meta: PaginationMeta;
}

// ── Standard Backend Response ──────────────────
export interface ApiResponse<T = unknown> {
  success: boolean;
  message: string;
  data: T;
  meta?: PaginationMeta;
}

// ── Enums ──────────────────────────────────────
export type OrderStatus = 'PENDING' | 'CONFIRMED' | 'PROCESSING' | 'OUT_FOR_DELIVERY' | 'DELIVERED' | 'CANCELLED';
export type PaymentStatus = 'PENDING' | 'SUCCESS' | 'FAILED' | 'CANCELLED' | 'REFUNDED';
export type DeliveryStatus = 'ASSIGNED' | 'ACCEPTED' | 'PICKED_UP' | 'IN_TRANSIT' | 'DELIVERED';
export type AccountStatus = 'ACTIVE' | 'INACTIVE' | 'SUSPENDED';
export type UserRole = 'SUPER_ADMIN' | 'ADMIN' | 'MANAGER' | 'DELIVERY_AGENT' | 'USER';
export type DiscountType = 'PERCENTAGE' | 'FIXED';

/**
 * ============================================================
 * API Types — Shared API response/request types
 * ============================================================
 */

export interface ApiError {
  message: string;
  status: number;
  data?: unknown;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface PaginationParams {
  page?: number;
  limit?: number;
  sort_by?: string;
  sort_order?: 'ASC' | 'DESC';
}

export interface ApiSuccessResponse<T = unknown> {
  data: T;
  message?: string;
}

export interface RefreshResponse {
  access_token: string;
  refresh_token?: string;
}

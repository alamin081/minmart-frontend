/**
 * Coupon types matching backend entities
 */
import type { DiscountType } from './api.types';

export interface Coupon {
  id: number;
  code: string;
  description?: string;
  discount_type: DiscountType;
  discount_value: number;
  min_order_amount: number;
  max_discount_amount?: number;
  usage_limit?: number;
  used_count: number;
  per_user_limit: number;
  valid_from: string;
  valid_until: string;
  is_active: boolean;
  target_segment?: string;
  created_at: string;
  updated_at: string;
}

export interface CreateCouponRequest {
  code: string;
  description?: string;
  discount_type: DiscountType;
  discount_value: number;
  min_order_amount?: number;
  max_discount_amount?: number;
  usage_limit?: number;
  per_user_limit?: number;
  valid_from: string;
  valid_until: string;
  is_active?: boolean;
  target_segment?: string;
}

export interface UpdateCouponRequest extends Partial<CreateCouponRequest> {}

export interface ValidateCouponRequest {
  code: string;
  order_amount: number;
}

export interface ValidateCouponResponse {
  valid: boolean;
  discount_amount: number;
  final_amount: number;
}

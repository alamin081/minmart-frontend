/**
 * Customer Saved Address Types — matches backend UserAddress entity
 */

export interface UserAddress {
  id: number;
  label: string;
  full_name?: string | null;
  phone?: string | null;
  address_line1: string;
  address_line2?: string | null;
  area?: string | null;
  city?: string | null;
  postal_code?: string | null;
  division?: string | null;
  formatted_address?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  is_default: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface CreateUserAddressRequest {
  label?: string;
  full_name?: string;
  phone?: string;
  address_line1: string;
  address_line2?: string;
  area?: string;
  city?: string;
  postal_code?: string;
  division?: string;
  formatted_address?: string;
  latitude?: number;
  longitude?: number;
  is_default?: boolean;
}

export type UpdateUserAddressRequest = Partial<CreateUserAddressRequest>;

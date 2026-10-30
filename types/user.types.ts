/**
 * User types matching backend entities
 */
import type { UserRole, AccountStatus, PaginationQuery } from './api.types';

export interface User {
  id: number;
  full_name?: string;
  email?: string;
  phone: string;
  role: UserRole;
  status: AccountStatus;
  address?: string;
  gender?: string;
  avatar_url?: string;
  created_at: string;
  updated_at: string;
}

export interface UpdateProfileRequest {
  full_name?: string;
  email?: string;
  address?: string;
  gender?: string;
  avatar_url?: string;
}

export interface UpdateUserStatusRequest {
  status: AccountStatus;
}

export interface UpdateUserRoleRequest {
  role: UserRole;
}

export interface UserFilterQuery extends PaginationQuery {
  role?: UserRole;
  /** Matches UserQueryDto.status on the backend. */
  status?: AccountStatus;
}

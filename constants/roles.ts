/**
 * ============================================================
 * Role Constants
 * ============================================================
 */

import type { UserRole } from '@/types/auth.types';

export const ROLES: Record<string, UserRole> = {
  SUPER_ADMIN: 'SUPER_ADMIN',
  ADMIN: 'ADMIN',
  MANAGER: 'MANAGER',
  DELIVERY_AGENT: 'DELIVERY_AGENT',
  USER: 'USER',
} as const;

export const DASHBOARD_ROLES: UserRole[] = [
  'SUPER_ADMIN',
  'ADMIN',
  'MANAGER',
  'DELIVERY_AGENT',
];

export const ADMIN_ROLES: UserRole[] = [
  'SUPER_ADMIN',
  'ADMIN',
];

export const ROLE_LABELS: Record<UserRole, string> = {
  SUPER_ADMIN: 'Super Admin',
  ADMIN: 'Admin',
  MANAGER: 'Manager',
  DELIVERY_AGENT: 'Delivery Agent',
  USER: 'Customer',
};

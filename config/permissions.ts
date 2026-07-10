/**
 * ============================================================
 * Permissions Configuration — RBAC permission matrix
 * ============================================================
 */

import type { UserRole } from '@/types/auth.types';

export type Permission =
  | 'products:read'
  | 'products:create'
  | 'products:update'
  | 'products:delete'
  | 'categories:read'
  | 'categories:create'
  | 'categories:update'
  | 'categories:delete'
  | 'orders:read'
  | 'orders:update'
  | 'orders:cancel'
  | 'inventory:read'
  | 'inventory:update'
  | 'users:read'
  | 'users:update'
  | 'users:delete'
  | 'users:manage-roles'
  | 'coupons:read'
  | 'coupons:create'
  | 'coupons:update'
  | 'coupons:delete'
  | 'reviews:read'
  | 'reviews:moderate'
  | 'delivery:read'
  | 'delivery:assign'
  | 'delivery:update'
  | 'analytics:read'
  | 'reports:read'
  | 'settings:read'
  | 'settings:update'
  | 'audit-logs:read'
  | 'notifications:read'
  | 'notifications:send'
  | 'banners:create'
  | 'banners:read'
  | 'banners:update'
  | 'banners:delete';

const ROLE_PERMISSIONS: Record<UserRole, Permission[]> = {
  SUPER_ADMIN: [
    'products:read', 'products:create', 'products:update', 'products:delete',
    'categories:read', 'categories:create', 'categories:update', 'categories:delete',
    'orders:read', 'orders:update', 'orders:cancel',
    'inventory:read', 'inventory:update',
    'users:read', 'users:update', 'users:delete', 'users:manage-roles',
    'coupons:read', 'coupons:create', 'coupons:update', 'coupons:delete',
    'reviews:read', 'reviews:moderate',
    'delivery:read', 'delivery:assign', 'delivery:update',
    'analytics:read', 'reports:read',
    'settings:read', 'settings:update',
    'audit-logs:read',
    'notifications:read', 'notifications:send',
    'banners:create', 'banners:read', 'banners:update', 'banners:delete',
  ],
  ADMIN: [
    'products:read', 'products:create', 'products:update', 'products:delete',
    'categories:read', 'categories:create', 'categories:update', 'categories:delete',
    'orders:read', 'orders:update', 'orders:cancel',
    'inventory:read', 'inventory:update',
    'users:read',
    'coupons:read', 'coupons:create', 'coupons:update', 'coupons:delete',
    'reviews:read', 'reviews:moderate',
    'delivery:read', 'delivery:assign',
    'analytics:read', 'reports:read',
    'notifications:read', 'notifications:send',
    'banners:create', 'banners:read', 'banners:update', 'banners:delete',
  ],
  MANAGER: [
    'products:read',
    'categories:read',
    'orders:read', 'orders:update',
    'inventory:read', 'inventory:update',
    'delivery:read', 'delivery:assign', 'delivery:update',
    'reports:read',
    'notifications:read',
  ],
  DELIVERY_AGENT: [
    'delivery:read', 'delivery:update',
    'orders:read',
    'notifications:read',
  ],
  USER: [],
};

export function hasPermission(role: UserRole, permission: Permission): boolean {
  return ROLE_PERMISSIONS[role]?.includes(permission) ?? false;
}

export function hasAnyPermission(role: UserRole, permissions: Permission[]): boolean {
  return permissions.some((p) => hasPermission(role, p));
}

export function hasAllPermissions(role: UserRole, permissions: Permission[]): boolean {
  return permissions.every((p) => hasPermission(role, p));
}

export function getPermissions(role: UserRole): Permission[] {
  return ROLE_PERMISSIONS[role] || [];
}

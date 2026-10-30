/**
 * Navigation Configuration — Role-based sidebar navigation
 */

import { ROUTES } from './routes';
import type { UserRole } from '@/types/auth.types';

export interface NavItem {
  href: string;
  label: string;
  icon: string;
}

export interface NavGroup {
  title?: string;
  items: NavItem[];
}

// ── Role → Dashboard Root Map ──────────────────
export const ROLE_DASHBOARD_MAP: Record<UserRole, string> = {
  SUPER_ADMIN: ROUTES.DASHBOARD.SUPER_ADMIN.ROOT,
  ADMIN: ROUTES.DASHBOARD.ADMIN.ROOT,
  MANAGER: ROUTES.DASHBOARD.MANAGER.ROOT,
  DELIVERY_AGENT: ROUTES.DASHBOARD.DELIVERY.ROOT,
  USER: ROUTES.HOME,
};

// ── Super Admin Navigation ─────────────────────
const SUPER_ADMIN_NAV: NavGroup[] = [
  {
    title: 'Overview',
    items: [
      { href: '/dashboard/super-admin', label: 'Dashboard', icon: '📊' },
      { href: '/dashboard/super-admin/analytics', label: 'Analytics', icon: '📈' },
    ],
  },
  {
    title: 'People',
    items: [
      { href: ROUTES.DASHBOARD.SUPER_ADMIN.USERS, label: 'Users', icon: '👥' },
      { href: ROUTES.DASHBOARD.SUPER_ADMIN.CUSTOMERS, label: 'Customers', icon: '👤' },
      { href: '/dashboard/super-admin/sessions', label: 'Sessions', icon: '🔐' },
    ],
  },
  {
    title: 'Catalog',
    items: [
      { href: '/dashboard/super-admin/products', label: 'Products', icon: '📦' },
      { href: '/dashboard/super-admin/categories', label: 'Categories', icon: '🗂️' },
      { href: '/dashboard/super-admin/inventory', label: 'Inventory', icon: '📊' },
    ],
  },
  {
    title: 'Sales',
    items: [
      { href: ROUTES.DASHBOARD.SUPER_ADMIN.ORDERS, label: 'Orders', icon: '📋' },
      { href: '/dashboard/super-admin/payments', label: 'Payments', icon: '💳' },
      { href: '/dashboard/super-admin/coupons', label: 'Coupons', icon: '🎟️' },
    ],
  },
  {
    title: 'Operations',
    items: [
      { href: '/dashboard/super-admin/deliveries', label: 'Deliveries', icon: '🚚' },
      { href: '/dashboard/super-admin/reviews', label: 'Reviews', icon: '⭐' },
      { href: '/dashboard/super-admin/notifications', label: 'Notifications', icon: '🔔' },
    ],
  },
  {
    title: 'System',
    items: [
      { href: '/dashboard/super-admin/profile', label: 'Profile', icon: '👤' },
      { href: '/dashboard/super-admin/settings', label: 'Settings', icon: '⚙️' },
      { href: '/dashboard/super-admin/settings/storage', label: 'Storage', icon: '💾' },
    ],
  },
];

const ADMIN_NAV: NavGroup[] = [
  {
    title: 'Overview',
    items: [
      { href: ROUTES.DASHBOARD.ADMIN.ROOT, label: 'Dashboard', icon: '📊' },
      { href: '/dashboard/admin/analytics', label: 'Analytics', icon: '📈' },
      { href: '/dashboard/admin/search', label: 'Search', icon: '🔍' },
      { href: '/dashboard/admin/alerts', label: 'Alerts', icon: '🔔' },
    ],
  },
  {
    title: 'Catalog',
    items: [
      { href: ROUTES.DASHBOARD.ADMIN.PRODUCTS, label: 'Products', icon: '📦' },
      { href: ROUTES.DASHBOARD.ADMIN.CATEGORIES, label: 'Categories', icon: '🗂️' },
      { href: ROUTES.DASHBOARD.ADMIN.COLLECTIONS, label: 'Collections', icon: '✨' },
      { href: ROUTES.DASHBOARD.ADMIN.BANNERS, label: 'Banners', icon: '🖼️' },
      { href: ROUTES.DASHBOARD.ADMIN.HOMEPAGE_LAYOUT, label: 'Homepage Layout', icon: '📐' },
    ],
  },
  {
    title: 'Inventory',
    items: [
      { href: ROUTES.DASHBOARD.ADMIN.INVENTORY, label: 'Stock Overview', icon: '📊' },
      { href: '/dashboard/admin/inventory/movements', label: 'Stock Movements', icon: '🔄' },
      { href: '/dashboard/admin/inventory/batches', label: 'Batches & Expiry', icon: '📅' },
    ],
  },
  {
    title: 'Procurement',
    items: [
      { href: '/dashboard/admin/procurement', label: 'Overview', icon: '🏭' },
      { href: '/dashboard/admin/procurement/suppliers', label: 'Suppliers', icon: '👥' },
      { href: '/dashboard/admin/procurement/purchase-orders', label: 'Purchase Orders', icon: '📋' },
    ],
  },

  {
    title: 'Sales',
    items: [
      { href: ROUTES.DASHBOARD.ADMIN.ORDERS, label: 'Orders', icon: '📋' },
      { href: ROUTES.DASHBOARD.ADMIN.CUSTOMERS, label: 'Customers', icon: '👤' },
      { href: '/dashboard/admin/user-segments', label: 'Verifications', icon: '🛡️' },
      { href: ROUTES.DASHBOARD.ADMIN.COUPONS, label: 'Coupons', icon: '🎟️' },
      { href: ROUTES.DASHBOARD.ADMIN.REVIEWS, label: 'Reviews', icon: '⭐' },
    ],
  },
  {
    title: 'System',
    items: [
      { href: '/dashboard/admin/audit-logs', label: 'Audit Logs', icon: '🛡️' },
      { href: '/dashboard/admin/exports', label: 'Export Center', icon: '📥' },
      { href: '/dashboard/admin/saved-views', label: 'Saved Views', icon: '🔖' },
      { href: ROUTES.DASHBOARD.ADMIN.REPORTS, label: 'Reports', icon: '📈' },
      { href: ROUTES.DASHBOARD.ADMIN.NOTIFICATIONS, label: 'Notifications', icon: '🔔' },
    ],
  },
];

const MANAGER_NAV: NavGroup[] = [
  {
    title: 'Overview',
    items: [
      { href: ROUTES.DASHBOARD.MANAGER.ROOT, label: 'Dashboard', icon: '📊' },
    ],
  },
  {
    title: 'Operations',
    items: [
      { href: ROUTES.DASHBOARD.MANAGER.OPERATIONS, label: 'Operations', icon: '🔧' },
      { href: ROUTES.DASHBOARD.MANAGER.INVENTORY, label: 'Inventory', icon: '📊' },
      { href: ROUTES.DASHBOARD.MANAGER.DELIVERIES, label: 'Deliveries', icon: '🚚' },
      { href: ROUTES.DASHBOARD.MANAGER.STAFF, label: 'Staff', icon: '👥' },
      { href: ROUTES.DASHBOARD.MANAGER.REPORTS, label: 'Reports', icon: '📈' },
    ],
  },
];

const DELIVERY_NAV: NavGroup[] = [
  {
    title: 'Overview',
    items: [
      { href: ROUTES.DASHBOARD.DELIVERY.ROOT, label: 'Dashboard', icon: '📊' },
    ],
  },
  {
    title: 'Deliveries',
    items: [
      { href: ROUTES.DASHBOARD.DELIVERY.ASSIGNED_ORDERS, label: 'Assigned Orders', icon: '📦' },
      { href: ROUTES.DASHBOARD.DELIVERY.TRACKING, label: 'Tracking', icon: '📍' },
      { href: ROUTES.DASHBOARD.DELIVERY.EARNINGS, label: 'Earnings', icon: '💰' },
      { href: ROUTES.DASHBOARD.DELIVERY.HISTORY, label: 'History', icon: '📜' },
    ],
  },
];

export function getNavigation(role?: UserRole): NavGroup[] {
  switch (role) {
    case 'SUPER_ADMIN': return SUPER_ADMIN_NAV;
    case 'ADMIN': return ADMIN_NAV;
    case 'MANAGER': return MANAGER_NAV;
    case 'DELIVERY_AGENT': return DELIVERY_NAV;
    default: return [];
  }
}

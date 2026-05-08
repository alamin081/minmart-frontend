/**
 * ============================================================
 * Navigation Configuration — Role-based sidebar navigation
 * ============================================================
 */

import { ROUTES } from './routes';
import type { UserRole } from '@/types/auth.types';

export interface NavItem {
  href: string;
  label: string;
  icon: string;
  badge?: string;
}

export interface NavGroup {
  title?: string;
  items: NavItem[];
}

// ──────────────────────────────────────────────
// Role → Dashboard Root Map
// ──────────────────────────────────────────────

export const ROLE_DASHBOARD_MAP: Record<UserRole, string> = {
  SUPER_ADMIN: ROUTES.DASHBOARD.SUPER_ADMIN.ROOT,
  ADMIN: ROUTES.DASHBOARD.ADMIN.ROOT,
  MANAGER: ROUTES.DASHBOARD.MANAGER.ROOT,
  DELIVERY_AGENT: ROUTES.DASHBOARD.DELIVERY.ROOT,
  USER: ROUTES.HOME,
};

// ──────────────────────────────────────────────
// Role-based Navigation
// ──────────────────────────────────────────────

const SUPER_ADMIN_NAV: NavGroup[] = [
  {
    title: 'Overview',
    items: [
      { href: ROUTES.DASHBOARD.SUPER_ADMIN.ROOT, label: 'Dashboard', icon: '📊' },
      { href: ROUTES.DASHBOARD.SUPER_ADMIN.ANALYTICS, label: 'Analytics', icon: '📈' },
    ],
  },
  {
    title: 'Management',
    items: [
      { href: ROUTES.DASHBOARD.SUPER_ADMIN.USERS, label: 'Users', icon: '👥' },
      { href: ROUTES.DASHBOARD.SUPER_ADMIN.ADMINS, label: 'Admins', icon: '🛡️' },
      { href: ROUTES.DASHBOARD.SUPER_ADMIN.AUDIT_LOGS, label: 'Audit Logs', icon: '📋' },
    ],
  },
  {
    title: 'System',
    items: [
      { href: ROUTES.DASHBOARD.SUPER_ADMIN.SETTINGS, label: 'Settings', icon: '⚙️' },
    ],
  },
];

const ADMIN_NAV: NavGroup[] = [
  {
    title: 'Overview',
    items: [
      { href: ROUTES.DASHBOARD.ADMIN.ROOT, label: 'Dashboard', icon: '📊' },
    ],
  },
  {
    title: 'Catalog',
    items: [
      { href: ROUTES.DASHBOARD.ADMIN.PRODUCTS, label: 'Products', icon: '📦' },
      { href: ROUTES.DASHBOARD.ADMIN.CATEGORIES, label: 'Categories', icon: '🗂️' },
      { href: ROUTES.DASHBOARD.ADMIN.INVENTORY, label: 'Inventory', icon: '📊' },
    ],
  },
  {
    title: 'Sales',
    items: [
      { href: ROUTES.DASHBOARD.ADMIN.ORDERS, label: 'Orders', icon: '📋' },
      { href: ROUTES.DASHBOARD.ADMIN.CUSTOMERS, label: 'Customers', icon: '👤' },
      { href: ROUTES.DASHBOARD.ADMIN.COUPONS, label: 'Coupons', icon: '🎟️' },
      { href: ROUTES.DASHBOARD.ADMIN.REVIEWS, label: 'Reviews', icon: '⭐' },
    ],
  },
  {
    title: 'Analytics',
    items: [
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
    case 'SUPER_ADMIN':
      return SUPER_ADMIN_NAV;
    case 'ADMIN':
      return ADMIN_NAV;
    case 'MANAGER':
      return MANAGER_NAV;
    case 'DELIVERY_AGENT':
      return DELIVERY_NAV;
    default:
      return [];
  }
}

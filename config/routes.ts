/**
 * ============================================================
 * Route Configuration — Single source of truth for all routes
 * ============================================================
 */

export const ROUTES = {
  // Public
  HOME: '/',
  PRODUCTS: '/products',
  PRODUCT_DETAIL: (id: string | number) => `/products/${id}`,
  CATEGORIES: '/categories',
  CATEGORY_DETAIL: (slug: string) => `/categories/${slug}`,
  OFFERS: '/offers',
  SEARCH: '/search',
  ABOUT: '/about',
  CONTACT: '/contact',
  FAQ: '/faq',
  LOCATION: '/location',
  SUBSCRIPTION: '/subscription',

  // Auth
  LOGIN: '/login',
  SIGNUP: '/signup',
  FORGOT_PASSWORD: '/forgot-password',
  CHANGE_PASSWORD: '/change-password',
  RESET_PASSWORD: '/reset-password',
  VERIFY_OTP: '/verify-otp',

  // Protected - User
  CART: '/cart',
  CHECKOUT: '/checkout',
  CHECKOUT_CONFIRMATION: (orderId: string | number) => `/checkout/confirmation?orderId=${orderId}`,
  PROFILE: '/profile',
  PROFILE_ORDERS: '/profile/orders',
  PROFILE_ORDER_DETAIL: (id: string | number) => `/profile/orders/${id}`,
  PROFILE_WISHLIST: '/profile/wishlist',
  PROFILE_ADDRESSES: '/profile/addresses',
  PROFILE_NOTIFICATIONS: '/profile/notifications',
  PROFILE_SETTINGS: '/profile/settings',
  PROFILE_VERIFICATION: '/profile/verification',

  // Payment Callbacks
  PAYMENT_SUCCESS: '/payment/success',
  PAYMENT_FAILED: '/payment/failed',
  PAYMENT_CANCELLED: '/payment/cancelled',

  // Dashboard
  DASHBOARD: {
    SUPER_ADMIN: {
      ROOT: '/dashboard/super-admin',
      ANALYTICS: '/dashboard/super-admin/analytics',
      USERS: '/dashboard/super-admin/users',
      CUSTOMERS: '/dashboard/super-admin/customers',
      ORDERS: '/dashboard/super-admin/orders',
      ADMINS: '/dashboard/super-admin/admins',
      SETTINGS: '/dashboard/super-admin/settings',
      AUDIT_LOGS: '/dashboard/super-admin/audit-logs',
    },
    ADMIN: {
      ROOT: '/dashboard/admin',
      PRODUCTS: '/dashboard/admin/products',
      CATEGORIES: '/dashboard/admin/categories',
      COLLECTIONS: '/dashboard/admin/collections',
      BANNERS: '/dashboard/admin/banners',
      HOMEPAGE_LAYOUT: '/dashboard/admin/homepage-layout',
      ORDERS: '/dashboard/admin/orders',
      INVENTORY: '/dashboard/admin/inventory',
      CUSTOMERS: '/dashboard/admin/customers',
      COUPONS: '/dashboard/admin/coupons',
      REVIEWS: '/dashboard/admin/reviews',
      REPORTS: '/dashboard/admin/reports',
      NOTIFICATIONS: '/dashboard/admin/notifications',
    },
    MANAGER: {
      ROOT: '/dashboard/manager',
      OPERATIONS: '/dashboard/manager/operations',
      INVENTORY: '/dashboard/manager/inventory',
      DELIVERIES: '/dashboard/manager/deliveries',
      STAFF: '/dashboard/manager/staff',
      REPORTS: '/dashboard/manager/reports',
    },
    DELIVERY: {
      ROOT: '/dashboard/delivery',
      ASSIGNED_ORDERS: '/dashboard/delivery/assigned-orders',
      TRACKING: '/dashboard/delivery/tracking',
      EARNINGS: '/dashboard/delivery/earnings',
      HISTORY: '/dashboard/delivery/history',
    },
  },

  // System
  UNAUTHORIZED: '/unauthorized',
  API_HEALTH: '/api/health',
} as const;

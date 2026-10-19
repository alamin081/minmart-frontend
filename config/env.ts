/**
 * ============================================================
 * Environment Configuration — Centralized env access
 * ============================================================
 */

export const env = {
  // API base URL — relative path for browser-side requests (proxied by Next.js rewrites)
  API_BASE_URL: process.env.NEXT_PUBLIC_API_URL || '/api/v1',

  // Direct backend URL — used for image <img src> that may involve 302 redirects.
  // In production, the Next.js proxy handles these transparently.
  BACKEND_DIRECT_URL: process.env.NEXT_PUBLIC_BACKEND_URL || '/api/v1',
  
  // Socket.IO — empty string means same-origin (proxied via Next.js rewrite)
  SOCKET_URL: process.env.NEXT_PUBLIC_SOCKET_URL || '',

  // App
  APP_NAME: process.env.NEXT_PUBLIC_APP_NAME || 'MinMart',
  APP_URL: process.env.NEXT_PUBLIC_APP_URL || '',

  // Feature Flags
  IS_DEV: process.env.NODE_ENV === 'development',
  IS_PROD: process.env.NODE_ENV === 'production',
} as const;


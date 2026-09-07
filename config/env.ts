/**
 * ============================================================
 * Environment Configuration — Centralized env access
 * ============================================================
 */

export const env = {
  // API (may be relative like '/api/v1' when using Next.js rewrites proxy)
  API_BASE_URL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000/api/v1',

  // Direct backend URL — bypasses Next.js proxy for image serving (302 redirects).
  // The proxy intercepts redirects; image <img src> must hit the backend directly.
  BACKEND_DIRECT_URL: process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:3000/api/v1',
  
  // Socket
  SOCKET_URL: process.env.NEXT_PUBLIC_SOCKET_URL || 'http://localhost:3000',

  // App
  APP_NAME: process.env.NEXT_PUBLIC_APP_NAME || 'MinMart',
  APP_URL: process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:4000',

  // Feature Flags
  IS_DEV: process.env.NODE_ENV === 'development',
  IS_PROD: process.env.NODE_ENV === 'production',
} as const;

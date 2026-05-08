/**
 * ============================================================
 * Next.js Middleware — Route Protection & Redirects
 * ============================================================
 */

import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

// Routes that require authentication
const PROTECTED_ROUTES = ['/dashboard', '/profile', '/checkout'];

// Routes only for unauthenticated users
const AUTH_ROUTES = ['/login', '/signup', '/forgot-password', '/reset-password', '/verify-otp'];

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Check for auth token in cookies or localStorage (via cookie bridge)
  // Note: middleware can't access localStorage, so we rely on cookie-based check
  // For now, client-side guards handle the actual protection
  // This middleware handles basic redirects

  // Redirect legacy /category to /categories
  if (pathname === '/category') {
    return NextResponse.redirect(new URL('/categories', request.url));
  }

  // Redirect legacy /offer to /offers
  if (pathname === '/offer') {
    return NextResponse.redirect(new URL('/offers', request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    // Match all routes except static assets and API
    '/((?!_next|api|favicon.ico|placeholder.png).*)',
  ],
};

import type { NextConfig } from "next";
import { SECURITY_HEADERS, enforcedCsp } from './lib/security/csp';

const backendInternalUrl =
  process.env.BACKEND_INTERNAL_URL || 'http://localhost:3000';

const nextConfig: NextConfig = {
  // Enable standalone output for Docker optimization
  output: process.env.NEXT_OUTPUT === 'standalone' ? 'standalone' : undefined,

  // B7b-1: do not advertise the framework.
  poweredByHeader: false,

  // B7b-1: enforced CSP + security headers on every page and asset.
  // /api/* is excluded: those responses come from the backend, which
  // sets its own (helmet) headers. The strict nonce policy comes from
  // middleware.ts — Report-Only, or replacing this baseline on documents
  // when CSP_NONCE_ENFORCE=true. The baseline must stay HERE: Next copies
  // middleware response headers onto the rendered request, so a baseline
  // set in middleware would hide the nonce from rendering.
  async headers() {
    return [
      {
        source: '/((?!api/).*)',
        headers: [
          { key: 'Content-Security-Policy', value: enforcedCsp(process.env.NODE_ENV === 'development') },
          ...SECURITY_HEADERS,
        ],
      },
    ];
  },

  // Prevent 308 redirect on /socket.io/ → /socket.io (breaks Socket.IO)
  skipTrailingSlashRedirect: true,

  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '**.amazonaws.com',
      },
      {
        protocol: 'http',
        hostname: 'localhost',
        port: '3000',
      },
      {
        protocol: 'http',
        hostname: 'backend',
        port: '3000',
      },
    ],
  },

  async rewrites() {
    return [
      // API proxy — all /api/v1/* requests go to backend
      {
        source: '/api/v1/:path*',
        destination: `${backendInternalUrl}/api/v1/:path*`,
      },
      // Socket.IO proxy — WebSocket upgrade handled by Next.js
      {
        source: '/socket.io/',
        destination: `${backendInternalUrl}/socket.io/`,
      },
      {
        source: '/socket.io/:path*',
        destination: `${backendInternalUrl}/socket.io/:path*`,
      },
    ];
  },
};

export default nextConfig;

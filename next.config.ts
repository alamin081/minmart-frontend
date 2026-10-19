import type { NextConfig } from "next";

const backendInternalUrl =
  process.env.BACKEND_INTERNAL_URL || 'http://localhost:3000';

const nextConfig: NextConfig = {
  // Enable standalone output for Docker optimization
  output: process.env.NEXT_OUTPUT === 'standalone' ? 'standalone' : undefined,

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

import type { NextConfig } from 'next';

const BACKEND_URL = process.env.BACKEND_API_URL || 'http://127.0.0.1:8080';

const nextConfig: NextConfig = {
  serverExternalPackages: ['@prisma/client', 'prisma'],
  images: {
    unoptimized: true,
  },
  experimental: {
    optimizePackageImports: ['lucide-react', 'recharts', 'framer-motion'],
  },
  async rewrites() {
    return [
      { source: '/api/health', destination: `${BACKEND_URL}/api/health` },
      { source: '/api/auth/:path*', destination: `${BACKEND_URL}/api/auth/:path*` },
      { source: '/api/warehouses', destination: `${BACKEND_URL}/api/warehouses` },
      { source: '/api/warehouses/:path*', destination: `${BACKEND_URL}/api/warehouses/:path*` },
      { source: '/api/skus', destination: `${BACKEND_URL}/api/skus` },
      { source: '/api/skus/:path*', destination: `${BACKEND_URL}/api/skus/:path*` },
      { source: '/api/inventory', destination: `${BACKEND_URL}/api/inventory` },
      { source: '/api/inventory/:path*', destination: `${BACKEND_URL}/api/inventory/:path*` },
      { source: '/api/orders', destination: `${BACKEND_URL}/api/orders` },
      { source: '/api/orders/:path*', destination: `${BACKEND_URL}/api/orders/:path*` },
      { source: '/api/reservations', destination: `${BACKEND_URL}/api/reservations` },
      { source: '/api/reservations/:path*', destination: `${BACKEND_URL}/api/reservations/:path*` },
      { source: '/api/shipments', destination: `${BACKEND_URL}/api/shipments` },
      { source: '/api/shipments/:path*', destination: `${BACKEND_URL}/api/shipments/:path*` },
      { source: '/api/warehouse-events', destination: `${BACKEND_URL}/api/warehouse-events` },
      { source: '/api/warehouse-events/:path*', destination: `${BACKEND_URL}/api/warehouse-events/:path*` },
      { source: '/api/reconciliations', destination: `${BACKEND_URL}/api/reconciliations` },
      { source: '/api/reconciliations/:path*', destination: `${BACKEND_URL}/api/reconciliations/:path*` },
      { source: '/api/events/:path*', destination: `${BACKEND_URL}/api/events/:path*` },
      { source: '/api/audit-entries', destination: `${BACKEND_URL}/api/audit-entries` },
      { source: '/api/audit-entries/:path*', destination: `${BACKEND_URL}/api/audit-entries/:path*` },
      { source: '/api/audit/:path*', destination: `${BACKEND_URL}/api/audit-entries` },
      { source: '/api/outbox', destination: `${BACKEND_URL}/api/outbox` },
      { source: '/api/outbox/:path*', destination: `${BACKEND_URL}/api/outbox/:path*` },
      { source: '/api/admin/:path*', destination: `${BACKEND_URL}/api/admin/:path*` },
    ];
  },
};

export default nextConfig;

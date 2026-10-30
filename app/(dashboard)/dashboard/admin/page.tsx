/**
 * Admin Dashboard — order analytics.
 *
 * Every figure comes from the backend. Nothing here is hardcoded, and
 * nothing recomputes a total the API already supplies:
 *
 *  - "Orders Today" uses GET /admin/analytics/orders/today, whose day
 *    boundary is resolved from Asia/Dhaka server-side. The browser
 *    clock is deliberately not consulted — for the six hours either
 *    side of Dhaka midnight it disagrees with the backend.
 *  - "Total Sales" is the backend's DELIVERED-only revenue, so
 *    CANCELLED orders can never reach it. That meaning is intentional.
 *  - "Completed" counts DELIVERED. There is no COMPLETED status in the
 *    database; it is a label.
 *
 * Cards are wrapped in Link rather than giving StatCard an onClick, so
 * the shared component keeps its current contract.
 */
'use client';

import Link from 'next/link';
import { RoleGuard } from '@/lib/auth/role-guard';
import { StatCard } from '@/components/shared/StatCard';
import { useOrderStatusCounts, useRevenueSummary, useOrdersToday } from '@/modules/analytics/hooks';

const ORDERS_PATH = '/dashboard/admin/orders';

/** Dash while loading, and on error — never a misleading zero. */
function stat(value: number | undefined, loading: boolean, error: boolean): string {
  if (loading) return '…';
  if (error || value === undefined) return '—';
  return value.toLocaleString('en-BD');
}

function money(value: number | undefined, loading: boolean, error: boolean): string {
  if (loading) return '…';
  if (error || value === undefined) return '৳ —';
  return `৳ ${value.toLocaleString('en-BD', { maximumFractionDigits: 2 })}`;
}

export default function AdminDashboard() {
  const counts = useOrderStatusCounts();
  const revenue = useRevenueSummary();
  const todayOrders = useOrdersToday();

  const c = counts.data;

  return (
    <RoleGuard allowedRoles={['ADMIN', 'SUPER_ADMIN']}>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">Admin Dashboard</h1>
          {todayOrders.data && (
            <p className="mt-1 text-sm text-gray-500">
              Today is the {todayOrders.data.timezone} business day.
            </p>
          )}
        </div>

        {(counts.isError || revenue.isError || todayOrders.isError) && (
          <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            Some analytics could not be loaded. The figures below may be incomplete.
          </div>
        )}

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-4">
          {/* Clears the status filter. */}
          <Link href={ORDERS_PATH} className="block focus:outline-none focus:ring-2 focus:ring-blue-500 rounded-xl">
            <StatCard
              title="Total Orders"
              value={stat(revenue.data?.total_orders, revenue.isPending, revenue.isError)}
              color="blue"
              icon="📋"
            />
          </Link>

          <Link href={`${ORDERS_PATH}?status=PENDING`} className="block focus:outline-none focus:ring-2 focus:ring-blue-500 rounded-xl">
            <StatCard
              title="Pending"
              value={stat(c?.PENDING, counts.isPending, counts.isError)}
              color="orange"
              icon="⏳"
            />
          </Link>

          <Link href={`${ORDERS_PATH}?status=PROCESSING`} className="block focus:outline-none focus:ring-2 focus:ring-blue-500 rounded-xl">
            <StatCard
              title="Processing"
              value={stat(c?.PROCESSING, counts.isPending, counts.isError)}
              color="purple"
              icon="⚙️"
            />
          </Link>

          {/* DELIVERED is the stored status; "Completed" is the label. */}
          <Link href={`${ORDERS_PATH}?status=DELIVERED`} className="block focus:outline-none focus:ring-2 focus:ring-blue-500 rounded-xl">
            <StatCard
              title="Completed"
              value={stat(c?.DELIVERED, counts.isPending, counts.isError)}
              color="green"
              icon="✅"
            />
          </Link>

          <Link href={`${ORDERS_PATH}?status=CANCELLED`} className="block focus:outline-none focus:ring-2 focus:ring-blue-500 rounded-xl">
            <StatCard
              title="Cancelled"
              value={stat(c?.CANCELLED, counts.isPending, counts.isError)}
              color="red"
              icon="🚫"
            />
          </Link>

          <Link href={ORDERS_PATH} className="block focus:outline-none focus:ring-2 focus:ring-blue-500 rounded-xl">
            <StatCard
              title="Orders Today"
              value={stat(todayOrders.data?.total_orders, todayOrders.isPending, todayOrders.isError)}
              color="blue"
              icon="📅"
              trend="Asia/Dhaka"
            />
          </Link>

          {/* No status filter: this is DELIVERED-only revenue already. */}
          <StatCard
            title="Total Sales"
            value={money(revenue.data?.total_revenue, revenue.isPending, revenue.isError)}
            color="green"
            icon="💰"
            trend="Delivered only"
          />

          <StatCard
            title="Sales Today"
            value={money(todayOrders.data?.total_revenue, todayOrders.isPending, todayOrders.isError)}
            color="purple"
            icon="💵"
            trend="Excludes cancelled"
          />
        </div>

        <div className="rounded-xl bg-white p-6 shadow-sm">
          <div className="mb-2 flex items-center justify-between">
            <h2 className="text-lg font-semibold text-gray-700">Orders</h2>
            <Link href={ORDERS_PATH} className="text-sm font-medium text-blue-600 hover:text-blue-700">
              View all orders →
            </Link>
          </div>
          <p className="text-sm text-gray-500">
            Search, filter by order or payment status, and manage orders from the orders page.
          </p>
        </div>
      </div>
    </RoleGuard>
  );
}

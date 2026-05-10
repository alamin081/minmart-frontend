/**
 * Super Admin Dashboard — Analytics Overview
 */
'use client';

import { useEffect, useState } from 'react';
import { RoleGuard } from '@/lib/auth/role-guard';
import { StatCard } from '@/components/shared/StatCard';
import { analyticsApi } from '@/lib/api';
import { getApiErrorMessage } from '@/lib/utils/error';
import type { RevenueAnalytics, SalesDataPoint, OrderStatusCount, TopProduct, LowStockProduct } from '@/types/global.types';

export default function SuperAdminDashboard() {
  const [revenue, setRevenue] = useState<RevenueAnalytics | null>(null);
  const [sales, setSales] = useState<SalesDataPoint[]>([]);
  const [orderStats, setOrderStats] = useState<OrderStatusCount[]>([]);
  const [topProducts, setTopProducts] = useState<TopProduct[]>([]);
  const [lowStock, setLowStock] = useState<LowStockProduct[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const [rev, sal, ord, top, low] = await Promise.allSettled([
          analyticsApi.getRevenue(),
          analyticsApi.getSales('daily'),
          analyticsApi.getOrderStats(),
          analyticsApi.getTopProducts(5),
          analyticsApi.getLowStock(10),
        ]);
        if (rev.status === 'fulfilled') setRevenue(rev.value);
        if (sal.status === 'fulfilled') setSales(sal.value);
        if (ord.status === 'fulfilled') setOrderStats(ord.value);
        if (top.status === 'fulfilled') setTopProducts(top.value);
        if (low.status === 'fulfilled') setLowStock(low.value);
      } catch (e) { console.error(e); }
      finally { setLoading(false); }
    }
    load();
  }, []);

  const fmt = (n?: number) => n != null ? `৳${n.toLocaleString('en-BD')}` : '—';

  return (
    <RoleGuard allowedRoles={['SUPER_ADMIN']}>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Dashboard Overview</h1>
          <p className="text-sm text-gray-500 mt-1">Welcome back! Here&apos;s what&apos;s happening with your store.</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          <StatCard title="Total Revenue" value={fmt(revenue?.total_revenue)} color="green" icon="💰" />
          <StatCard title="Pending Revenue" value={fmt(revenue?.pending_revenue)} color="orange" icon="⏳" />
          <StatCard title="Total Orders" value={String(revenue?.total_orders ?? '—')} color="blue" icon="📦" />
          <StatCard title="Total Users" value={String(revenue?.total_users ?? '—')} color="purple" icon="👥" />
          <StatCard title="Total Products" value={String(revenue?.total_products ?? '—')} color="red" icon="🏷️" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Order Status Distribution */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h2 className="text-lg font-semibold text-gray-800 mb-4">Order Status</h2>
            {orderStats.length === 0 ? (
              <p className="text-sm text-gray-500">No order data yet</p>
            ) : (
              <div className="space-y-3">
                {orderStats.map((s) => {
                  const total = orderStats.reduce((a, b) => a + Number(b.count), 0);
                  const pct = total > 0 ? (Number(s.count) / total) * 100 : 0;
                  const colors: Record<string, string> = {
                    PENDING: 'bg-yellow-500', CONFIRMED: 'bg-blue-500', PROCESSING: 'bg-indigo-500',
                    OUT_FOR_DELIVERY: 'bg-purple-500', DELIVERED: 'bg-green-500', CANCELLED: 'bg-red-500',
                  };
                  return (
                    <div key={s.status}>
                      <div className="flex justify-between text-sm mb-1">
                        <span className="text-gray-600">{s.status.replace(/_/g, ' ')}</span>
                        <span className="font-medium text-gray-800">{s.count}</span>
                      </div>
                      <div className="w-full bg-gray-100 rounded-full h-2">
                        <div className={`h-2 rounded-full ${colors[s.status] || 'bg-gray-400'}`} style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Top Products */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h2 className="text-lg font-semibold text-gray-800 mb-4">Top Selling Products</h2>
            {topProducts.length === 0 ? (
              <p className="text-sm text-gray-500">No sales data yet</p>
            ) : (
              <div className="space-y-3">
                {topProducts.map((p, idx) => (
                  <div key={p.product_id} className="flex items-center justify-between py-2 border-b border-gray-100 last:border-0">
                    <div className="flex items-center gap-3">
                      <span className="flex items-center justify-center w-8 h-8 rounded-full bg-blue-100 text-blue-700 text-sm font-bold">
                        {idx + 1}
                      </span>
                      <span className="text-sm font-medium text-gray-700 truncate max-w-[200px]">{p.product_name}</span>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-semibold text-gray-800">{fmt(p.total_revenue)}</p>
                      <p className="text-xs text-gray-500">{p.total_sold} sold</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Low Stock Alerts */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">⚠️ Low Stock Alerts</h2>
          {lowStock.length === 0 ? (
            <p className="text-sm text-gray-500">All products are well-stocked!</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Product</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">SKU</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Stock</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Threshold</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {lowStock.map((p) => (
                    <tr key={p.id} className="hover:bg-gray-50">
                      <td className="px-4 py-3 text-sm text-gray-700 font-medium">{p.name}</td>
                      <td className="px-4 py-3 text-sm text-gray-500">{p.sku}</td>
                      <td className="px-4 py-3">
                        <span className={`text-sm font-semibold ${p.stock <= 0 ? 'text-red-600' : 'text-yellow-600'}`}>
                          {p.stock}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-500">{p.low_stock_threshold}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Sales Trend */}
        {sales.length > 0 && (
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h2 className="text-lg font-semibold text-gray-800 mb-4">Sales Trend (Daily)</h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
              {sales.slice(-7).map((s) => (
                <div key={s.date} className="text-center p-3 rounded-lg bg-gray-50">
                  <p className="text-xs text-gray-500">{new Date(s.date).toLocaleDateString('en', { month: 'short', day: 'numeric' })}</p>
                  <p className="text-lg font-bold text-gray-800 mt-1">{s.total_orders}</p>
                  <p className="text-xs text-green-600 font-medium">{fmt(s.revenue)}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </RoleGuard>
  );
}

/**
 * Analytics Page — Charts and detailed analytics
 */
'use client';

import { useEffect, useState } from 'react';
import { PageHeader } from '@/components/shared/PageHeader';
import { StatCard } from '@/components/shared/StatCard';
import { analyticsApi } from '@/lib/api';
import { showToast } from '@/lib/utils/toast';
import { getApiErrorMessage } from '@/lib/utils/error';
import type { RevenueAnalytics, SalesDataPoint, OrderStatusCount, TopProduct } from '@/types/global.types';

export default function AnalyticsPage() {
  const [revenue, setRevenue] = useState<RevenueAnalytics | null>(null);
  const [sales, setSales] = useState<SalesDataPoint[]>([]);
  const [orderStats, setOrderStats] = useState<OrderStatusCount[]>([]);
  const [topProducts, setTopProducts] = useState<TopProduct[]>([]);
  const [period, setPeriod] = useState<'daily' | 'weekly' | 'monthly'>('daily');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const [rev, ord, top] = await Promise.allSettled([
          analyticsApi.getRevenue(),
          analyticsApi.getOrderStats(),
          analyticsApi.getTopProducts(10),
        ]);
        if (rev.status === 'fulfilled') setRevenue(rev.value);
        if (ord.status === 'fulfilled') setOrderStats(ord.value);
        if (top.status === 'fulfilled') setTopProducts(top.value);
      } catch (e) { console.error(e); }
      finally { setLoading(false); }
    }
    load();
  }, []);

  useEffect(() => {
    analyticsApi.getSales(period).then(setSales).catch(() => {});
  }, [period]);

  const fmt = (n?: number) => n != null ? `৳${n.toLocaleString('en-BD')}` : '—';
  const maxRevenue = Math.max(...sales.map(s => s.revenue), 1);

  return (
    <div className="space-y-6">
      <PageHeader title="Analytics" description="Detailed business analytics and reports"
        breadcrumbs={[{ label: 'Dashboard', href: '/dashboard/super-admin' }, { label: 'Analytics' }]} />

      {/* Revenue Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <StatCard title="Total Revenue" value={fmt(revenue?.total_revenue)} color="green" icon="💰" />
        <StatCard title="Pending Revenue" value={fmt(revenue?.pending_revenue)} color="orange" icon="⏳" />
        <StatCard title="Total Orders" value={String(revenue?.total_orders ?? '—')} color="blue" icon="📦" />
        <StatCard title="Total Users" value={String(revenue?.total_users ?? '—')} color="purple" icon="👥" />
        <StatCard title="Total Products" value={String(revenue?.total_products ?? '—')} color="red" icon="🏷️" />
      </div>

      {/* Sales Chart */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-semibold text-gray-800">Sales Trend</h3>
          <div className="flex gap-1 bg-gray-100 rounded-lg p-1">
            {(['daily', 'weekly', 'monthly'] as const).map(p => (
              <button key={p} onClick={() => setPeriod(p)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${period === p ? 'bg-white shadow text-blue-600' : 'text-gray-600 hover:text-gray-800'}`}>
                {p.charAt(0).toUpperCase() + p.slice(1)}
              </button>
            ))}
          </div>
        </div>
        {sales.length === 0 ? (
          <p className="text-sm text-gray-500 text-center py-8">No sales data available</p>
        ) : (
          <div className="space-y-2">
            {sales.slice(-14).map((s) => (
              <div key={s.date} className="flex items-center gap-3">
                <span className="text-xs text-gray-500 w-20 flex-shrink-0">
                  {new Date(s.date).toLocaleDateString('en', { month: 'short', day: 'numeric' })}
                </span>
                <div className="flex-1 bg-gray-100 rounded-full h-6 relative overflow-hidden">
                  <div className="h-full bg-gradient-to-r from-blue-500 to-blue-600 rounded-full transition-all"
                    style={{ width: `${(s.revenue / maxRevenue) * 100}%` }} />
                </div>
                <span className="text-xs font-medium text-gray-700 w-24 text-right">{fmt(s.revenue)}</span>
                <span className="text-xs text-gray-500 w-16 text-right">{s.total_orders} orders</span>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Order Distribution */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Order Distribution</h3>
          {orderStats.length === 0 ? (
            <p className="text-sm text-gray-500">No data</p>
          ) : (
            <div className="space-y-3">
              {orderStats.map((s) => {
                const total = orderStats.reduce((a, b) => a + Number(b.count), 0);
                const pct = total > 0 ? ((Number(s.count) / total) * 100).toFixed(1) : '0';
                const colors: Record<string, string> = {
                  PENDING: 'bg-yellow-500', CONFIRMED: 'bg-blue-500', PROCESSING: 'bg-indigo-500',
                  OUT_FOR_DELIVERY: 'bg-purple-500', DELIVERED: 'bg-green-500', CANCELLED: 'bg-red-500',
                };
                return (
                  <div key={s.status} className="flex items-center gap-3">
                    <div className={`w-3 h-3 rounded-full ${colors[s.status] || 'bg-gray-400'}`} />
                    <span className="text-sm text-gray-600 flex-1">{s.status.replace(/_/g, ' ')}</span>
                    <span className="text-sm font-medium">{s.count}</span>
                    <span className="text-xs text-gray-400 w-12 text-right">{pct}%</span>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Top Products */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Top 10 Products</h3>
          {topProducts.length === 0 ? (
            <p className="text-sm text-gray-500">No data</p>
          ) : (
            <div className="space-y-3">
              {topProducts.map((p, idx) => (
                <div key={p.product_id} className="flex items-center gap-3">
                  <span className="w-6 h-6 rounded-full bg-blue-100 text-blue-700 text-xs font-bold flex items-center justify-center">{idx + 1}</span>
                  <span className="text-sm text-gray-700 flex-1 truncate">{p.product_name}</span>
                  <span className="text-xs text-gray-500">{p.total_sold} sold</span>
                  <span className="text-sm font-semibold">{fmt(p.total_revenue)}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

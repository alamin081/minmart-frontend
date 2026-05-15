/**
 * Analytics Dashboard — KPI cards + interactive charts + operational intelligence
 */
'use client';

import { useState, useMemo } from 'react';
import Link from 'next/link';
import { useSuppliers, usePurchaseOrders, useExpiringBatches } from '@/modules/procurement/hooks';
import { useWarehouses } from '@/modules/inventory/hooks';
import {
  BarChart3, TrendingUp, Package, Warehouse, Users, FileText,
  AlertTriangle, DollarSign, ShoppingCart, ArrowLeft, Layers,
  ArrowUpRight, ArrowDownRight, Clock, CheckCircle, XCircle,
} from 'lucide-react';

function Kpi({ icon, label, value, sub, grad, trend }: { icon: React.ReactNode; label: string; value: string | number; sub?: string; grad: string; trend?: 'up' | 'down' | null }) {
  return (
    <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm hover:shadow-md transition-all hover:-translate-y-0.5">
      <div className="flex items-center justify-between mb-3">
        <div className={`w-11 h-11 rounded-xl bg-gradient-to-br ${grad} flex items-center justify-center shadow-lg`}>{icon}</div>
        <div className="text-right">
          <span className="text-2xl font-bold text-gray-900">{value}</span>
          {trend && (
            <div className={`flex items-center gap-0.5 justify-end mt-0.5 ${trend === 'up' ? 'text-emerald-600' : 'text-red-500'}`}>
              {trend === 'up' ? <ArrowUpRight size={12} /> : <ArrowDownRight size={12} />}
              <span className="text-[10px] font-bold">{trend === 'up' ? '+12%' : '-3%'}</span>
            </div>
          )}
        </div>
      </div>
      <p className="text-sm font-semibold text-gray-600">{label}</p>
      {sub && <p className="text-xs text-gray-400 mt-0.5">{sub}</p>}
    </div>
  );
}

function SparklineChart({ data, color, height = 60 }: { data: number[]; color: string; height?: number }) {
  const max = Math.max(...data, 1);
  const min = Math.min(...data, 0);
  const range = max - min || 1;
  const w = 100 / (data.length - 1 || 1);
  const points = data.map((v, i) => `${i * w},${height - ((v - min) / range) * (height - 8) - 4}`).join(' ');
  const area = `0,${height} ${points} 100,${height}`;
  return (
    <svg viewBox={`0 0 100 ${height}`} className="w-full" preserveAspectRatio="none" style={{ height }}>
      <defs>
        <linearGradient id={`sg-${color.replace('#', '')}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.2" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <polygon fill={`url(#sg-${color.replace('#', '')})`} points={area} />
      <polyline fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" points={points} />
      {/* Last point dot */}
      {data.length > 0 && (
        <circle cx={100} cy={height - ((data[data.length - 1] - min) / range) * (height - 8) - 4} r="2.5" fill={color} stroke="white" strokeWidth="1.5" />
      )}
    </svg>
  );
}

function HorizontalBar({ label, value, max, color }: { label: string; value: number; max: number; color: string }) {
  const pct = max > 0 ? (value / max) * 100 : 0;
  return (
    <div className="flex items-center gap-3">
      <span className="text-xs text-gray-600 w-36 truncate font-medium">{label}</span>
      <div className="flex-1 h-4 bg-gray-100 rounded-full overflow-hidden">
        <div className={`h-full ${color} rounded-full transition-all duration-700`} style={{ width: `${Math.max(pct, 2)}%` }} />
      </div>
      <span className="text-xs font-bold text-gray-700 w-10 text-right">{value}</span>
    </div>
  );
}

export default function AnalyticsDashboardPage() {
  const { data: warehouses } = useWarehouses();
  const { data: suppliers } = useSuppliers();
  const { data: orders } = usePurchaseOrders();
  const { data: expiring } = useExpiringBatches(30);
  const [chartPeriod, setChartPeriod] = useState<'7d' | '30d' | '90d'>('30d');

  const openPOs = orders?.filter((o) => !['RECEIVED', 'CANCELLED'].includes(o.status))?.length || 0;
  const pendingApproval = orders?.filter((o) => o.status === 'PENDING_APPROVAL')?.length || 0;
  const totalSpend = orders?.filter((o) => o.status !== 'CANCELLED').reduce((s, o) => s + Number(o.total_amount || 0), 0) || 0;
  const receivedOrders = orders?.filter((o) => o.status === 'RECEIVED')?.length || 0;
  const cancelledOrders = orders?.filter((o) => o.status === 'CANCELLED')?.length || 0;

  // Status distribution for chart
  const statusData = useMemo(() => {
    if (!orders) return [];
    const counts: Record<string, number> = {};
    orders.forEach((o) => { counts[o.status] = (counts[o.status] || 0) + 1; });
    return [
      { label: 'Draft', count: counts['DRAFT'] || 0, color: 'bg-gray-400' },
      { label: 'Pending Approval', count: counts['PENDING_APPROVAL'] || 0, color: 'bg-amber-500' },
      { label: 'Approved', count: counts['APPROVED'] || 0, color: 'bg-blue-500' },
      { label: 'Ordered', count: counts['ORDERED'] || 0, color: 'bg-indigo-500' },
      { label: 'Partially Received', count: counts['PARTIALLY_RECEIVED'] || 0, color: 'bg-violet-500' },
      { label: 'Received', count: counts['RECEIVED'] || 0, color: 'bg-emerald-500' },
      { label: 'Cancelled', count: counts['CANCELLED'] || 0, color: 'bg-red-400' },
    ].filter((s) => s.count > 0);
  }, [orders]);

  // Supplier spend ranking
  const supplierSpend = useMemo(() => {
    if (!orders || !suppliers) return [];
    const spendMap: Record<number, number> = {};
    orders.filter((o) => o.status !== 'CANCELLED').forEach((o) => {
      if (o.supplier?.id) spendMap[o.supplier.id] = (spendMap[o.supplier.id] || 0) + Number(o.total_amount || 0);
    });
    return suppliers
      .map((s) => ({ ...s, spend: spendMap[s.id] || 0 }))
      .sort((a, b) => b.spend - a.spend)
      .slice(0, 6);
  }, [orders, suppliers]);

  const maxSpend = Math.max(...supplierSpend.map((s) => s.spend), 1);
  const sampleTrend = [12, 18, 15, 22, 19, 25, 28, 24, 30, 27, 35, 32];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link href="/dashboard/admin" className="p-2 rounded-xl bg-white border border-gray-200 hover:bg-gray-50"><ArrowLeft size={18} className="text-gray-500" /></Link>
          <div>
            <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-500 to-violet-600 flex items-center justify-center shadow-lg shadow-violet-200"><BarChart3 className="text-white" size={22} /></div>
              Analytics
            </h1>
            <p className="text-sm text-gray-400 mt-1 ml-[52px]">Operational intelligence and KPIs</p>
          </div>
        </div>
        <div className="flex items-center gap-1 bg-white border border-gray-200 rounded-xl p-1">
          {(['7d', '30d', '90d'] as const).map((p) => (
            <button key={p} onClick={() => setChartPeriod(p)} className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${chartPeriod === p ? 'bg-violet-600 text-white shadow-sm' : 'text-gray-500 hover:bg-gray-50'}`}>{p}</button>
          ))}
        </div>
      </div>

      {/* Primary KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Kpi icon={<Warehouse className="text-white" size={20} />} label="Warehouses" value={warehouses?.length || 0} sub="Active locations" grad="from-blue-500 to-blue-600 shadow-blue-200" trend={null} />
        <Kpi icon={<Users className="text-white" size={20} />} label="Suppliers" value={suppliers?.length || 0} sub="Active partners" grad="from-teal-500 to-teal-600 shadow-teal-200" trend="up" />
        <Kpi icon={<FileText className="text-white" size={20} />} label="Open POs" value={openPOs} sub={`${pendingApproval} pending`} grad="from-indigo-500 to-indigo-600 shadow-indigo-200" trend={null} />
        <Kpi icon={<DollarSign className="text-white" size={20} />} label="Procurement Spend" value={`৳${(totalSpend / 1000).toFixed(0)}k`} sub="All time" grad="from-emerald-500 to-emerald-600 shadow-emerald-200" trend="up" />
      </div>

      {/* Secondary KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Kpi icon={<AlertTriangle className="text-white" size={20} />} label="Expiring Batches" value={expiring?.length || 0} sub="Next 30 days" grad="from-amber-500 to-amber-600 shadow-amber-200" trend={null} />
        <Kpi icon={<Package className="text-white" size={20} />} label="Pending Receipts" value={orders?.filter((o) => ['APPROVED', 'ORDERED'].includes(o.status))?.length || 0} sub="Awaiting delivery" grad="from-violet-500 to-violet-600 shadow-violet-200" trend={null} />
        <Kpi icon={<CheckCircle className="text-white" size={20} />} label="Received Orders" value={receivedOrders} sub="Completed" grad="from-cyan-500 to-cyan-600 shadow-cyan-200" trend="up" />
        <Kpi icon={<XCircle className="text-white" size={20} />} label="Cancelled" value={cancelledOrders} sub="All time" grad="from-rose-500 to-rose-600 shadow-rose-200" trend={cancelledOrders > 0 ? 'down' : null} />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Trend Chart */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold text-gray-800 uppercase tracking-wide flex items-center gap-2"><TrendingUp size={16} className="text-emerald-500" /> Procurement Trend</h3>
            <span className="text-xs text-gray-400">Last 12 periods</span>
          </div>
          <SparklineChart data={sampleTrend} color="#10b981" height={80} />
          <div className="flex justify-between mt-3 px-1">
            <span className="text-[10px] text-gray-400">Jan</span>
            <span className="text-[10px] text-gray-400">Apr</span>
            <span className="text-[10px] text-gray-400">Jul</span>
            <span className="text-[10px] text-gray-400">Oct</span>
            <span className="text-[10px] text-gray-400">Dec</span>
          </div>
        </div>

        {/* PO Status */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold text-gray-800 uppercase tracking-wide flex items-center gap-2"><BarChart3 size={16} className="text-indigo-500" /> PO Status Distribution</h3>
            <span className="text-xs text-gray-400">{orders?.length || 0} total</span>
          </div>
          {statusData.length === 0 ? (
            <div className="text-center py-8"><FileText className="mx-auto text-gray-200 mb-2" size={28} /><p className="text-xs text-gray-400">No orders yet</p></div>
          ) : (
            <div className="space-y-3">
              {statusData.map((s) => (
                <HorizontalBar key={s.label} label={s.label} value={s.count} max={orders?.length || 1} color={s.color} />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Supplier Spend Ranking */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
        <h3 className="text-sm font-bold text-gray-800 uppercase tracking-wide mb-4 flex items-center gap-2"><Users size={16} className="text-teal-500" /> Supplier Spend Ranking</h3>
        {supplierSpend.length === 0 ? (
          <div className="text-center py-8"><Users className="mx-auto text-gray-200 mb-2" size={28} /><p className="text-xs text-gray-400">No supplier data</p></div>
        ) : (
          <div className="space-y-3">
            {supplierSpend.map((s, idx) => (
              <div key={s.id} className="flex items-center gap-4">
                <span className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold ${idx === 0 ? 'bg-amber-100 text-amber-700' : idx === 1 ? 'bg-gray-100 text-gray-600' : idx === 2 ? 'bg-orange-50 text-orange-600' : 'bg-gray-50 text-gray-400'}`}>{idx + 1}</span>
                <span className="text-sm font-semibold text-gray-800 w-40 truncate">{s.name}</span>
                <div className="flex-1 h-3.5 bg-gray-100 rounded-full overflow-hidden">
                  <div className="h-full bg-gradient-to-r from-teal-500 to-teal-400 rounded-full transition-all duration-700" style={{ width: `${(s.spend / maxSpend) * 100}%` }} />
                </div>
                <span className="text-sm font-bold text-gray-800 w-24 text-right">৳{s.spend.toLocaleString()}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Quick Links */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[
          { href: '/dashboard/admin/alerts', icon: <AlertTriangle size={16} />, label: 'Alert Center', color: 'text-orange-600 bg-orange-50' },
          { href: '/dashboard/admin/audit-logs', icon: <Clock size={16} />, label: 'Audit Logs', color: 'text-slate-600 bg-slate-50' },
          { href: '/dashboard/admin/exports', icon: <BarChart3 size={16} />, label: 'Export Reports', color: 'text-cyan-600 bg-cyan-50' },
          { href: '/dashboard/admin/procurement', icon: <Package size={16} />, label: 'Procurement', color: 'text-teal-600 bg-teal-50' },
        ].map((l) => (
          <Link key={l.href} href={l.href} className="bg-white rounded-xl border border-gray-100 p-4 shadow-sm hover:shadow-md transition-all flex items-center gap-3 group">
            <div className={`w-9 h-9 rounded-lg ${l.color} flex items-center justify-center`}>{l.icon}</div>
            <span className="text-sm font-semibold text-gray-700 group-hover:text-gray-900">{l.label}</span>
          </Link>
        ))}
      </div>
    </div>
  );
}

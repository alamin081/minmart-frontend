/**
 * Procurement Dashboard — KPI cards + quick links
 */
'use client';

import Link from 'next/link';
import { useSuppliers, usePurchaseOrders, useExpiringBatches } from '@/modules/procurement/hooks';
import {
  BarChart3, Users, FileText, PackageCheck, AlertTriangle,
  ArrowRight, Truck, Clock, DollarSign,
} from 'lucide-react';

function Kpi({ icon, label, value, sub, grad }: { icon: React.ReactNode; label: string; value: string | number; sub?: string; grad: string }) {
  return (
    <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm hover:shadow-md transition-shadow">
      <div className="flex items-center justify-between mb-3">
        <div className={`w-11 h-11 rounded-xl bg-gradient-to-br ${grad} flex items-center justify-center shadow-lg`}>{icon}</div>
        <span className="text-2xl font-bold text-gray-900">{value}</span>
      </div>
      <p className="text-sm font-semibold text-gray-600">{label}</p>
      {sub && <p className="text-xs text-gray-400 mt-0.5">{sub}</p>}
    </div>
  );
}

export default function ProcurementDashboardPage() {
  const { data: suppliers } = useSuppliers();
  const { data: orders } = usePurchaseOrders();
  const { data: expiring } = useExpiringBatches(30);

  const openPOs = orders?.filter((o) => !['RECEIVED', 'CANCELLED'].includes(o.status))?.length || 0;
  const pending = orders?.filter((o) => o.status === 'PENDING_APPROVAL')?.length || 0;
  const totalSpend = orders?.filter((o) => o.status !== 'CANCELLED').reduce((s, o) => s + Number(o.total_amount || 0), 0) || 0;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-teal-500 to-teal-600 flex items-center justify-center shadow-lg shadow-teal-200"><BarChart3 className="text-white" size={22} /></div>
          Procurement
        </h1>
        <p className="text-sm text-gray-400 mt-1 ml-[52px]">Suppliers, purchase orders, and batch tracking</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Kpi icon={<Users className="text-white" size={20} />} label="Suppliers" value={suppliers?.length || 0} sub="Active partners" grad="from-teal-500 to-teal-600 shadow-teal-200" />
        <Kpi icon={<FileText className="text-white" size={20} />} label="Open POs" value={openPOs} sub={`${pending} pending approval`} grad="from-blue-500 to-blue-600 shadow-blue-200" />
        <Kpi icon={<DollarSign className="text-white" size={20} />} label="Total Spend" value={`৳${totalSpend.toLocaleString()}`} sub="All time" grad="from-emerald-500 to-emerald-600 shadow-emerald-200" />
        <Kpi icon={<AlertTriangle className="text-white" size={20} />} label="Expiring Batches" value={expiring?.length || 0} sub="Next 30 days" grad="from-amber-500 to-amber-600 shadow-amber-200" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { href: '/dashboard/admin/procurement/suppliers', icon: <Users className="text-teal-600" size={20} />, bg: 'bg-teal-50 group-hover:bg-teal-100', label: 'Suppliers', sub: 'Manage vendors', accent: 'text-teal-500' },
          { href: '/dashboard/admin/procurement/purchase-orders', icon: <FileText className="text-blue-600" size={20} />, bg: 'bg-blue-50 group-hover:bg-blue-100', label: 'Purchase Orders', sub: 'Create & track POs', accent: 'text-blue-500' },
          { href: '/dashboard/admin/procurement/batches', icon: <PackageCheck className="text-violet-600" size={20} />, bg: 'bg-violet-50 group-hover:bg-violet-100', label: 'Batches & Expiry', sub: 'FIFO tracking', accent: 'text-violet-500' },
          { href: '/dashboard/admin/procurement/purchase-orders', icon: <Truck className="text-indigo-600" size={20} />, bg: 'bg-indigo-50 group-hover:bg-indigo-100', label: 'Receiving', sub: 'Goods inbound', accent: 'text-indigo-500' },
        ].map((l) => (
          <Link key={l.href + l.label} href={l.href} className="group bg-white rounded-2xl border border-gray-100 p-5 shadow-sm hover:shadow-md transition-all">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-xl ${l.bg} flex items-center justify-center transition-colors`}>{l.icon}</div>
                <div><p className="text-sm font-bold text-gray-800">{l.label}</p><p className="text-xs text-gray-400">{l.sub}</p></div>
              </div>
              <ArrowRight size={16} className={`text-gray-300 group-hover:${l.accent} transition-colors`} />
            </div>
          </Link>
        ))}
      </div>

      {/* Recent POs */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100 bg-gradient-to-r from-gray-50 to-white flex items-center justify-between">
          <h3 className="text-sm font-bold text-gray-800 uppercase tracking-wide flex items-center gap-2"><Clock size={16} className="text-blue-500" /> Recent Purchase Orders</h3>
          <Link href="/dashboard/admin/procurement/purchase-orders" className="text-xs text-blue-600 hover:underline font-semibold">View All →</Link>
        </div>
        <table className="w-full">
          <thead><tr className="border-b border-gray-100">
            <th className="text-left text-xs font-semibold text-gray-500 uppercase px-5 py-3">PO #</th>
            <th className="text-left text-xs font-semibold text-gray-500 uppercase px-5 py-3">Supplier</th>
            <th className="text-left text-xs font-semibold text-gray-500 uppercase px-5 py-3">Amount</th>
            <th className="text-left text-xs font-semibold text-gray-500 uppercase px-5 py-3">Status</th>
            <th className="text-left text-xs font-semibold text-gray-500 uppercase px-5 py-3">Date</th>
          </tr></thead>
          <tbody>
            {!orders || orders.length === 0 ? (
              <tr><td colSpan={5} className="text-center py-12"><FileText className="mx-auto text-gray-300 mb-3" size={28} /><p className="text-sm text-gray-500">No purchase orders yet</p></td></tr>
            ) : orders.slice(0, 5).map((po) => (
              <tr key={po.id} className="border-b border-gray-50 hover:bg-blue-50/30 transition-colors cursor-pointer" onClick={() => window.location.href = `/dashboard/admin/procurement/purchase-orders/${po.id}`}>
                <td className="px-5 py-3.5"><code className="text-xs font-mono text-blue-600 bg-blue-50 px-2 py-1 rounded-lg">{po.po_number}</code></td>
                <td className="px-5 py-3.5 text-sm text-gray-700">{po.supplier?.name || '—'}</td>
                <td className="px-5 py-3.5 text-sm font-semibold text-gray-800">৳{Number(po.total_amount).toLocaleString()}</td>
                <td className="px-5 py-3.5"><StatusBadge status={po.status} /></td>
                <td className="px-5 py-3.5 text-xs text-gray-400">{new Date(po.created_at).toLocaleDateString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const map: Record<string, string> = {
    DRAFT: 'bg-gray-100 text-gray-600', PENDING_APPROVAL: 'bg-amber-50 text-amber-700',
    APPROVED: 'bg-blue-50 text-blue-700', ORDERED: 'bg-indigo-50 text-indigo-700',
    PARTIALLY_RECEIVED: 'bg-violet-50 text-violet-700', RECEIVED: 'bg-emerald-50 text-emerald-700',
    CANCELLED: 'bg-red-50 text-red-600',
  };
  return <span className={`text-[11px] font-semibold px-2.5 py-1 rounded-full ${map[status] || 'bg-gray-100 text-gray-600'}`}>{status.replace(/_/g, ' ')}</span>;
}

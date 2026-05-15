/**
 * Purchase Orders List — with status filters and lifecycle management
 */
'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePurchaseOrders } from '@/modules/procurement/hooks';
import type { POStatus } from '@/modules/procurement/types';
import { Plus, ArrowLeft, FileText, Search, Filter } from 'lucide-react';

const STATUS_OPTS: { value: string; label: string }[] = [
  { value: '', label: 'All Statuses' },
  { value: 'DRAFT', label: 'Draft' },
  { value: 'PENDING_APPROVAL', label: 'Pending Approval' },
  { value: 'APPROVED', label: 'Approved' },
  { value: 'ORDERED', label: 'Ordered' },
  { value: 'PARTIALLY_RECEIVED', label: 'Partially Received' },
  { value: 'RECEIVED', label: 'Received' },
  { value: 'CANCELLED', label: 'Cancelled' },
];

function StatusBadge({ status }: { status: string }) {
  const m: Record<string, string> = {
    DRAFT: 'bg-gray-100 text-gray-600', PENDING_APPROVAL: 'bg-amber-50 text-amber-700',
    APPROVED: 'bg-blue-50 text-blue-700', ORDERED: 'bg-indigo-50 text-indigo-700',
    PARTIALLY_RECEIVED: 'bg-violet-50 text-violet-700', RECEIVED: 'bg-emerald-50 text-emerald-700',
    CANCELLED: 'bg-red-50 text-red-600',
  };
  return <span className={`text-[11px] font-semibold px-2.5 py-1 rounded-full ${m[status] || 'bg-gray-100 text-gray-600'}`}>{status.replace(/_/g, ' ')}</span>;
}

export default function PurchaseOrdersPage() {
  const { data: orders, isLoading } = usePurchaseOrders();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  const filtered = (orders || []).filter((o) => {
    if (statusFilter && o.status !== statusFilter) return false;
    if (search && !o.po_number.toLowerCase().includes(search.toLowerCase()) && !o.supplier?.name?.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link href="/dashboard/admin/procurement" className="p-2 rounded-xl bg-white border border-gray-200 hover:bg-gray-50"><ArrowLeft size={18} className="text-gray-500" /></Link>
          <div>
            <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center shadow-lg shadow-blue-200"><FileText className="text-white" size={22} /></div>
              Purchase Orders
            </h1>
            <p className="text-sm text-gray-400 mt-1 ml-[52px]">{orders?.length || 0} orders</p>
          </div>
        </div>
        <Link href="/dashboard/admin/procurement/purchase-orders/new" className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-blue-600 to-blue-500 text-white rounded-xl text-sm font-bold shadow-lg shadow-blue-200 hover:from-blue-700 hover:to-blue-600 transition-all">
          <Plus size={18} /> New PO
        </Link>
      </div>

      <div className="flex items-center gap-3">
        <div className="flex-1 relative">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
          <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search PO# or supplier..." className="w-full pl-11 pr-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm text-gray-900 focus:outline-none focus:border-blue-300 focus:ring-2 focus:ring-blue-100 placeholder:text-gray-300" />
        </div>
        <div className="relative">
          <Filter className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={14} />
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="pl-8 pr-8 py-2.5 bg-white border border-gray-200 rounded-xl text-sm text-gray-700 focus:outline-none focus:border-blue-300 appearance-none">
            {STATUS_OPTS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <table className="w-full">
          <thead><tr className="border-b border-gray-100 bg-gradient-to-r from-gray-50 to-white">
            <th className="text-left text-xs font-semibold text-gray-500 uppercase px-5 py-3">PO Number</th>
            <th className="text-left text-xs font-semibold text-gray-500 uppercase px-5 py-3">Supplier</th>
            <th className="text-left text-xs font-semibold text-gray-500 uppercase px-5 py-3">Warehouse</th>
            <th className="text-left text-xs font-semibold text-gray-500 uppercase px-5 py-3">Items</th>
            <th className="text-left text-xs font-semibold text-gray-500 uppercase px-5 py-3">Total</th>
            <th className="text-left text-xs font-semibold text-gray-500 uppercase px-5 py-3">Status</th>
            <th className="text-left text-xs font-semibold text-gray-500 uppercase px-5 py-3">Created</th>
          </tr></thead>
          <tbody>
            {isLoading ? Array.from({ length: 6 }).map((_, i) => (
              <tr key={i} className="border-b border-gray-50 animate-pulse">
                {Array.from({ length: 7 }).map((_, j) => <td key={j} className="px-5 py-4"><div className="h-4 bg-gray-100 rounded w-20" /></td>)}
              </tr>
            )) : filtered.length === 0 ? (
              <tr><td colSpan={7} className="text-center py-16">
                <FileText className="mx-auto text-gray-300 mb-3" size={28} />
                <p className="text-sm font-semibold text-gray-500">No purchase orders found</p>
                <Link href="/dashboard/admin/procurement/purchase-orders/new" className="mt-3 inline-block text-sm text-blue-600 hover:underline font-semibold">Create your first PO →</Link>
              </td></tr>
            ) : filtered.map((po) => (
              <tr key={po.id} className="border-b border-gray-50 hover:bg-blue-50/30 transition-colors cursor-pointer" onClick={() => window.location.href = `/dashboard/admin/procurement/purchase-orders/${po.id}`}>
                <td className="px-5 py-3.5"><code className="text-xs font-mono text-blue-600 bg-blue-50 px-2 py-1 rounded-lg">{po.po_number}</code></td>
                <td className="px-5 py-3.5 text-sm text-gray-700 font-medium">{po.supplier?.name || '—'}</td>
                <td className="px-5 py-3.5 text-sm text-gray-500">{po.warehouse?.name || '—'}</td>
                <td className="px-5 py-3.5"><span className="text-xs bg-gray-50 text-gray-600 px-2 py-1 rounded-lg font-semibold">{po.items?.length || 0}</span></td>
                <td className="px-5 py-3.5 text-sm font-bold text-gray-800">৳{Number(po.total_amount).toLocaleString()}</td>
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

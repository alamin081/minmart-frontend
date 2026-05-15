/**
 * Batch & Expiry Dashboard — Expiring batches + FIFO tracking
 */
'use client';

import Link from 'next/link';
import { useExpiringBatches } from '@/modules/procurement/hooks';
import { ArrowLeft, PackageCheck, AlertTriangle, Clock, Calendar } from 'lucide-react';

export default function BatchesPage() {
  const { data: batches, isLoading } = useExpiringBatches(90);

  const expired = batches?.filter((b) => b.expiry_date && new Date(b.expiry_date) < new Date()) || [];
  const nearExpiry = batches?.filter((b) => b.expiry_date && new Date(b.expiry_date) >= new Date()) || [];

  const daysUntil = (d: string) => {
    const diff = Math.ceil((new Date(d).getTime() - Date.now()) / (1000 * 60 * 60 * 24));
    return diff;
  };

  const severityColor = (d: string) => {
    const days = daysUntil(d);
    if (days <= 0) return 'bg-red-50 text-red-700 border-red-200';
    if (days <= 7) return 'bg-red-50 text-red-600 border-red-100';
    if (days <= 30) return 'bg-amber-50 text-amber-700 border-amber-100';
    return 'bg-blue-50 text-blue-600 border-blue-100';
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link href="/dashboard/admin/procurement" className="p-2 rounded-xl bg-white border border-gray-200 hover:bg-gray-50"><ArrowLeft size={18} className="text-gray-500" /></Link>
          <div>
            <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-500 to-violet-600 flex items-center justify-center shadow-lg shadow-violet-200"><PackageCheck className="text-white" size={22} /></div>
              Batches & Expiry
            </h1>
            <p className="text-sm text-gray-400 mt-1 ml-[52px]">FIFO tracking and expiration management</p>
          </div>
        </div>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm">
          <div className="flex items-center gap-2 mb-2"><AlertTriangle size={16} className="text-red-500" /><span className="text-xs font-semibold text-gray-500 uppercase">Expired</span></div>
          <p className="text-2xl font-bold text-red-600">{expired.length}</p>
        </div>
        <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm">
          <div className="flex items-center gap-2 mb-2"><Clock size={16} className="text-amber-500" /><span className="text-xs font-semibold text-gray-500 uppercase">Expiring Soon</span></div>
          <p className="text-2xl font-bold text-amber-600">{nearExpiry.filter((b) => b.expiry_date && daysUntil(b.expiry_date) <= 30).length}</p>
        </div>
        <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm">
          <div className="flex items-center gap-2 mb-2"><PackageCheck size={16} className="text-violet-500" /><span className="text-xs font-semibold text-gray-500 uppercase">Total Batches</span></div>
          <p className="text-2xl font-bold text-gray-900">{batches?.length || 0}</p>
        </div>
      </div>

      {/* Batch Table */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100 bg-gradient-to-r from-violet-50 to-white">
          <h3 className="text-sm font-bold text-gray-800 uppercase tracking-wide flex items-center gap-2"><Calendar size={16} className="text-violet-500" /> Expiring Batches (90 days)</h3>
        </div>
        <table className="w-full">
          <thead><tr className="border-b border-gray-100">
            <th className="text-left text-xs font-semibold text-gray-500 uppercase px-5 py-3">Batch #</th>
            <th className="text-left text-xs font-semibold text-gray-500 uppercase px-5 py-3">Variant</th>
            <th className="text-left text-xs font-semibold text-gray-500 uppercase px-5 py-3">Warehouse</th>
            <th className="text-left text-xs font-semibold text-gray-500 uppercase px-5 py-3">Remaining</th>
            <th className="text-left text-xs font-semibold text-gray-500 uppercase px-5 py-3">Expiry Date</th>
            <th className="text-left text-xs font-semibold text-gray-500 uppercase px-5 py-3">Days Left</th>
            <th className="text-left text-xs font-semibold text-gray-500 uppercase px-5 py-3">Status</th>
          </tr></thead>
          <tbody>
            {isLoading ? Array.from({ length: 5 }).map((_, i) => (
              <tr key={i} className="border-b border-gray-50 animate-pulse">
                {Array.from({ length: 7 }).map((_, j) => <td key={j} className="px-5 py-4"><div className="h-4 bg-gray-100 rounded w-20" /></td>)}
              </tr>
            )) : !batches || batches.length === 0 ? (
              <tr><td colSpan={7} className="text-center py-16">
                <PackageCheck className="mx-auto text-emerald-400 mb-3" size={28} />
                <p className="text-sm font-semibold text-emerald-700">No expiring batches</p>
                <p className="text-xs text-gray-400 mt-1">All batches have safe expiry dates</p>
              </td></tr>
            ) : batches.map((b) => {
              const days = b.expiry_date ? daysUntil(b.expiry_date) : null;
              return (
                <tr key={b.id} className="border-b border-gray-50 hover:bg-violet-50/30 transition-colors">
                  <td className="px-5 py-3.5"><code className="text-xs font-mono text-violet-600 bg-violet-50 px-2 py-1 rounded-lg">{b.batch_number}</code></td>
                  <td className="px-5 py-3.5">
                    <p className="text-sm font-semibold text-gray-800">{b.variant?.name || `#${b.variant?.id}`}</p>
                    {b.variant?.sku && <p className="text-[11px] text-gray-400">SKU: {b.variant.sku}</p>}
                  </td>
                  <td className="px-5 py-3.5 text-sm text-gray-600">{b.warehouse?.name || '—'}</td>
                  <td className="px-5 py-3.5 text-sm font-bold text-gray-800">{b.quantity_remaining} / {b.quantity_received}</td>
                  <td className="px-5 py-3.5 text-sm text-gray-600">{b.expiry_date ? new Date(b.expiry_date).toLocaleDateString() : '—'}</td>
                  <td className="px-5 py-3.5">
                    {days !== null && <span className={`text-xs font-bold px-2.5 py-1 rounded-full border ${severityColor(b.expiry_date!)}`}>
                      {days <= 0 ? 'EXPIRED' : `${days}d`}
                    </span>}
                  </td>
                  <td className="px-5 py-3.5">
                    <span className={`text-[11px] font-semibold px-2.5 py-1 rounded-full ${b.status === 'ACTIVE' ? 'bg-emerald-50 text-emerald-700' : b.status === 'EXPIRED' ? 'bg-red-50 text-red-600' : 'bg-gray-100 text-gray-500'}`}>{b.status}</span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

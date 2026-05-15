/**
 * Alert Center — Unified operational alerts inbox
 * Aggregates: low stock, expiring batches, pending PO approvals
 */
'use client';

import { useState, useMemo } from 'react';
import Link from 'next/link';
import { usePurchaseOrders, useExpiringBatches } from '@/modules/procurement/hooks';
import {
  Bell, ArrowLeft, AlertTriangle, ShieldAlert, Clock, FileText,
  CheckCircle, Filter, Package,
} from 'lucide-react';
import type { SystemAlert } from '@/modules/system/types';

type Severity = 'all' | 'critical' | 'warning' | 'info';

export default function AlertCenterPage() {
  const { data: orders } = usePurchaseOrders();
  const { data: expiring } = useExpiringBatches(90);
  const [filter, setFilter] = useState<Severity>('all');
  const [acknowledged, setAcknowledged] = useState<Set<string>>(new Set());

  // Build alerts from real data
  const alerts = useMemo<SystemAlert[]>(() => {
    const a: SystemAlert[] = [];

    // Pending approval POs
    orders?.filter((o) => o.status === 'PENDING_APPROVAL').forEach((o) => {
      a.push({
        id: `po-pending-${o.id}`, type: 'pending_approval', severity: 'warning',
        title: `PO ${o.po_number} awaiting approval`,
        message: `${o.supplier?.name} — ৳${Number(o.total_amount).toLocaleString()}`,
        entity_type: 'purchase_order', entity_id: o.id,
        link: `/dashboard/admin/procurement/purchase-orders/${o.id}`,
        acknowledged: acknowledged.has(`po-pending-${o.id}`), created_at: o.created_at,
      });
    });

    // Expiring batches
    expiring?.forEach((b) => {
      const days = b.expiry_date ? Math.ceil((new Date(b.expiry_date).getTime() - Date.now()) / (1000 * 60 * 60 * 24)) : null;
      if (days === null) return;
      const sev = days <= 0 ? 'critical' : days <= 7 ? 'critical' : 'warning';
      a.push({
        id: `batch-exp-${b.id}`, type: days <= 0 ? 'expired' : 'near_expiry', severity: sev,
        title: days <= 0 ? `Batch ${b.batch_number} EXPIRED` : `Batch ${b.batch_number} expires in ${days}d`,
        message: `${b.variant?.name || 'Variant'} @ ${b.warehouse?.name || 'Warehouse'} — ${b.quantity_remaining} units`,
        entity_type: 'batch', entity_id: b.id,
        link: `/dashboard/admin/procurement/batches`,
        acknowledged: acknowledged.has(`batch-exp-${b.id}`), created_at: b.created_at,
      });
    });

    // Overdue POs (ordered > 7 days ago, not received)
    orders?.filter((o) => o.status === 'ORDERED' && o.ordered_at).forEach((o) => {
      const days = Math.ceil((Date.now() - new Date(o.ordered_at!).getTime()) / (1000 * 60 * 60 * 24));
      if (days > 7) {
        a.push({
          id: `po-overdue-${o.id}`, type: 'overdue', severity: 'warning',
          title: `PO ${o.po_number} overdue (${days} days)`,
          message: `${o.supplier?.name} — ordered ${new Date(o.ordered_at!).toLocaleDateString()}`,
          entity_type: 'purchase_order', entity_id: o.id,
          link: `/dashboard/admin/procurement/purchase-orders/${o.id}`,
          acknowledged: acknowledged.has(`po-overdue-${o.id}`), created_at: o.ordered_at!,
        });
      }
    });

    return a.sort((x, y) => { const s = { critical: 0, warning: 1, info: 2 }; return (s[x.severity] ?? 2) - (s[y.severity] ?? 2); });
  }, [orders, expiring, acknowledged]);

  const filtered = filter === 'all' ? alerts : alerts.filter((a) => a.severity === filter);
  const counts = { all: alerts.length, critical: alerts.filter((a) => a.severity === 'critical').length, warning: alerts.filter((a) => a.severity === 'warning').length, info: alerts.filter((a) => a.severity === 'info').length };

  const sevIcon = (s: string) => s === 'critical' ? <ShieldAlert size={16} className="text-red-500" /> : s === 'warning' ? <AlertTriangle size={16} className="text-amber-500" /> : <Clock size={16} className="text-blue-500" />;
  const sevBg = (s: string) => s === 'critical' ? 'border-l-red-500 bg-red-50/30' : s === 'warning' ? 'border-l-amber-500 bg-amber-50/30' : 'border-l-blue-500 bg-blue-50/30';

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link href="/dashboard/admin" className="p-2 rounded-xl bg-white border border-gray-200 hover:bg-gray-50"><ArrowLeft size={18} className="text-gray-500" /></Link>
          <div>
            <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-orange-500 to-orange-600 flex items-center justify-center shadow-lg shadow-orange-200"><Bell className="text-white" size={22} /></div>
              Alert Center
            </h1>
            <p className="text-sm text-gray-400 mt-1 ml-[52px]">{alerts.filter((a) => !a.acknowledged).length} unacknowledged alerts</p>
          </div>
        </div>
      </div>

      {/* Severity Filters */}
      <div className="flex items-center gap-2">
        {(['all', 'critical', 'warning', 'info'] as Severity[]).map((s) => (
          <button key={s} onClick={() => setFilter(s)}
            className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all ${filter === s ? (s === 'critical' ? 'bg-red-100 text-red-700 border-2 border-red-200' : s === 'warning' ? 'bg-amber-100 text-amber-700 border-2 border-amber-200' : s === 'info' ? 'bg-blue-100 text-blue-700 border-2 border-blue-200' : 'bg-gray-800 text-white border-2 border-gray-800') : 'bg-white border-2 border-gray-100 text-gray-500'}`}>
            {s === 'all' ? 'All' : s.charAt(0).toUpperCase() + s.slice(1)} ({counts[s]})
          </button>
        ))}
      </div>

      {/* Alerts List */}
      {filtered.length === 0 ? (
        <div className="bg-white rounded-2xl border border-gray-100 p-16 text-center shadow-sm">
          <CheckCircle className="mx-auto text-emerald-400 mb-4" size={36} />
          <p className="text-sm font-bold text-emerald-700">All clear!</p>
          <p className="text-xs text-gray-400 mt-1">No {filter !== 'all' ? filter : ''} alerts</p>
        </div>
      ) : (
        <div className="space-y-2">
          {filtered.map((alert) => (
            <div key={alert.id} className={`bg-white rounded-xl border border-gray-100 border-l-4 shadow-sm overflow-hidden transition-all ${alert.acknowledged ? 'opacity-50' : ''} ${sevBg(alert.severity)}`}>
              <div className="flex items-center justify-between px-5 py-4">
                <div className="flex items-center gap-3 min-w-0">
                  {sevIcon(alert.severity)}
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-gray-800 truncate">{alert.title}</p>
                    <p className="text-xs text-gray-500 truncate mt-0.5">{alert.message}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0 ml-4">
                  <span className="text-[10px] text-gray-400">{new Date(alert.created_at).toLocaleDateString()}</span>
                  {alert.link && <Link href={alert.link} className="text-xs text-blue-600 hover:underline font-semibold">View →</Link>}
                  {!alert.acknowledged && (
                    <button onClick={() => setAcknowledged((p) => new Set(p).add(alert.id))} className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-400 hover:text-emerald-600">
                      <CheckCircle size={14} />
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

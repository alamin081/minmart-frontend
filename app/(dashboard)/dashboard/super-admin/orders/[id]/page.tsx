/**
 * Order Detail — View, status update, cancel, timeline
 */
'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { PageHeader } from '@/components/shared/PageHeader';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { ConfirmDialog } from '@/components/shared/ConfirmDialog';
import { orderApi, paymentApi, deliveryApi } from '@/lib/api';
import { showToast } from '@/lib/utils/toast';
import { getApiErrorMessage } from '@/lib/utils/error';
import type { Order, OrderStatus } from '@/types/order.types';

const TRANSITIONS: Record<string, string[]> = {
  PENDING: ['CONFIRMED', 'CANCELLED'], CONFIRMED: ['PROCESSING', 'CANCELLED'],
  PROCESSING: ['OUT_FOR_DELIVERY', 'CANCELLED'], OUT_FOR_DELIVERY: ['DELIVERED'],
};

export default function OrderDetailPage() {
  const { id } = useParams() as { id: string };
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [statusDialog, setStatusDialog] = useState<OrderStatus | null>(null);
  const [cancelDialog, setCancelDialog] = useState(false);
  const [cancelReason, setCancelReason] = useState('');
  const [actionLoading, setActionLoading] = useState(false);

  const load = async () => {
    try { setOrder(await orderApi.getById(Number(id))); }
    catch (e) { showToast.error(getApiErrorMessage(e)); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, [id]);

  const handleStatusUpdate = async () => {
    if (!statusDialog || !order) return;
    setActionLoading(true);
    try {
      await orderApi.updateStatus(order.id, { status: statusDialog });
      showToast.success(`Status updated to ${statusDialog}`);
      setStatusDialog(null); load();
    } catch (e) { showToast.error(getApiErrorMessage(e)); }
    finally { setActionLoading(false); }
  };

  const handleCancel = async () => {
    if (!order) return;
    setActionLoading(true);
    try {
      await orderApi.cancel(order.id, { reason: cancelReason });
      showToast.success('Order cancelled');
      setCancelDialog(false); load();
    } catch (e) { showToast.error(getApiErrorMessage(e)); }
    finally { setActionLoading(false); }
  };

  const fmt = (n: number) => `৳${n.toLocaleString('en-BD')}`;
  if (loading) return <div className="flex justify-center py-12"><div className="animate-spin h-8 w-8 border-2 border-blue-600 border-t-transparent rounded-full" /></div>;
  if (!order) return <div className="text-center py-12 text-gray-500">Order not found</div>;

  const nextStatuses = TRANSITIONS[order.status] || [];

  return (
    <div className="space-y-6">
      <PageHeader title={`Order ${order.order_number}`}
        breadcrumbs={[{ label: 'Dashboard', href: '/dashboard/super-admin' }, { label: 'Orders', href: '/dashboard/super-admin/orders' }, { label: order.order_number }]}
        actions={
          <div className="flex gap-2">
            {nextStatuses.filter(s => s !== 'CANCELLED').map(s => (
              <button key={s} onClick={() => setStatusDialog(s as OrderStatus)}
                className="px-3 py-2 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
                → {s.replace(/_/g, ' ')}
              </button>
            ))}
            {nextStatuses.includes('CANCELLED') && (
              <button onClick={() => setCancelDialog(true)}
                className="px-3 py-2 text-sm bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors">Cancel Order</button>
            )}
          </div>
        } />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          {/* Order Info */}
          <div className="bg-white rounded-xl shadow-sm border p-6">
            <div className="flex items-center gap-3 mb-4">
              <StatusBadge status={order.status} />
              <span className="text-sm text-gray-500">{order.payment_method}</span>
            </div>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div><span className="text-gray-500">Customer</span><p className="font-medium">{order.user?.full_name || '—'}</p></div>
              <div><span className="text-gray-500">Phone</span><p className="font-medium">{order.shipping_phone}</p></div>
              <div className="col-span-2"><span className="text-gray-500">Address</span><p className="font-medium">{order.shipping_address}</p></div>
              {order.notes && <div className="col-span-2"><span className="text-gray-500">Notes</span><p>{order.notes}</p></div>}
            </div>
          </div>
          {/* Items */}
          <div className="bg-white rounded-xl shadow-sm border p-6">
            <h3 className="font-semibold mb-3">Items ({order.items?.length || 0})</h3>
            <div className="divide-y">
              {order.items?.map(item => (
                <div key={item.id} className="flex justify-between py-3">
                  <div><p className="font-medium text-sm">{item.product_name}</p><p className="text-xs text-gray-500">Qty: {item.quantity} × {fmt(item.unit_price)}</p></div>
                  <p className="font-semibold text-sm">{fmt(item.total_price)}</p>
                </div>
              ))}
            </div>
            <div className="border-t pt-3 mt-3 space-y-1 text-sm">
              <div className="flex justify-between"><span>Subtotal</span><span>{fmt(order.total_amount)}</span></div>
              {order.discount_amount > 0 && <div className="flex justify-between text-green-600"><span>Discount</span><span>-{fmt(order.discount_amount)}</span></div>}
              <div className="flex justify-between font-bold text-lg pt-1"><span>Total</span><span>{fmt(order.final_amount || order.total_amount)}</span></div>
            </div>
          </div>
        </div>
        {/* Timeline */}
        <div className="bg-white rounded-xl shadow-sm border p-6">
          <h3 className="font-semibold mb-4">Status History</h3>
          <div className="space-y-4">
            {order.status_history?.map((h, i) => (
              <div key={h.id} className="flex gap-3">
                <div className="flex flex-col items-center">
                  <div className={`w-3 h-3 rounded-full ${i === 0 ? 'bg-blue-600' : 'bg-gray-300'}`} />
                  {i < (order.status_history?.length || 0) - 1 && <div className="w-0.5 flex-1 bg-gray-200 mt-1" />}
                </div>
                <div className="pb-4">
                  <p className="text-sm font-medium"><StatusBadge status={h.to_status} /></p>
                  {h.note && <p className="text-xs text-gray-500 mt-1">{h.note}</p>}
                  <p className="text-xs text-gray-400 mt-1">{new Date(h.created_at).toLocaleString()}</p>
                  {h.changed_by && <p className="text-xs text-gray-400">by {h.changed_by.full_name}</p>}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <ConfirmDialog open={!!statusDialog} title="Update Order Status"
        message={`Change order status to ${statusDialog?.replace(/_/g, ' ')}?`}
        confirmText="Update" variant="info" loading={actionLoading}
        onConfirm={handleStatusUpdate} onCancel={() => setStatusDialog(null)} />

      {cancelDialog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-black/50" onClick={() => setCancelDialog(false)} />
          <div className="relative bg-white rounded-xl shadow-xl max-w-md w-full p-6">
            <h3 className="text-lg font-semibold mb-3">Cancel Order</h3>
            <textarea value={cancelReason} onChange={(e) => setCancelReason(e.target.value)} placeholder="Reason (optional)"
              className="w-full px-3 py-2 border rounded-lg text-sm h-20 resize-none mb-4" />
            <div className="flex gap-3 justify-end">
              <button onClick={() => setCancelDialog(false)} className="px-4 py-2 text-sm bg-gray-100 rounded-lg">Cancel</button>
              <button onClick={handleCancel} disabled={actionLoading}
                className="px-4 py-2 text-sm bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50">
                {actionLoading ? 'Cancelling...' : 'Confirm Cancel'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

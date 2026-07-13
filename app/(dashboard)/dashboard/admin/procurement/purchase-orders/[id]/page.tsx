/**
 * Purchase Order Detail — Status management + goods receiving
 */
'use client';

import { useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { usePurchaseOrder, useUpdatePOStatus, useReceiveStock } from '@/modules/procurement/hooks';
import type { ReceiveItemRequest } from '@/modules/procurement/types';
import {
  ArrowLeft, FileText, Check, XCircle, Truck, Loader2,
  Package, Clock, User, Warehouse, DollarSign,
} from 'lucide-react';

function StatusBadge({ status }: { status: string }) {
  const m: Record<string, string> = {
    DRAFT: 'bg-gray-100 text-gray-600', PENDING_APPROVAL: 'bg-amber-50 text-amber-700',
    APPROVED: 'bg-blue-50 text-blue-700', ORDERED: 'bg-indigo-50 text-indigo-700',
    PARTIALLY_RECEIVED: 'bg-violet-50 text-violet-700', RECEIVED: 'bg-emerald-50 text-emerald-700',
    CANCELLED: 'bg-red-50 text-red-600',
  };
  return <span className={`text-xs font-bold px-3 py-1.5 rounded-full ${m[status] || 'bg-gray-100 text-gray-600'}`}>{status.replace(/_/g, ' ')}</span>;
}

export default function PODetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const poId = Number(id);
  const { data: po, isLoading } = usePurchaseOrder(poId || null);
  const statusMut = useUpdatePOStatus();
  const receiveMut = useReceiveStock();
  const [receiving, setReceiving] = useState(false);
  const [receiveQtys, setReceiveQtys] = useState<Record<number, number>>({});
  const [batchNumbers, setBatchNumbers] = useState<Record<number, string>>({});
  const [mfgDates, setMfgDates] = useState<Record<number, string>>({});
  const [expiryDates, setExpiryDates] = useState<Record<number, string>>({});

  if (isLoading) return <div className="flex items-center justify-center py-32"><Loader2 className="animate-spin text-gray-400" size={24} /></div>;
  if (!po) return <div className="text-center py-32"><p className="text-sm text-gray-500">PO not found</p></div>;

  const canSubmit = po.status === 'DRAFT';
  const canApprove = po.status === 'PENDING_APPROVAL';
  const canMarkOrdered = po.status === 'APPROVED';
  const canCancel = !['RECEIVED', 'CANCELLED'].includes(po.status);
  const canReceive = ['APPROVED', 'ORDERED', 'PARTIALLY_RECEIVED'].includes(po.status);

  const handleStatusChange = (status: string) => statusMut.mutate({ id: poId, status });

  const handleReceive = () => {
    const items: ReceiveItemRequest[] = (po.items || [])
      .filter((i) => (receiveQtys[i.id] || 0) > 0)
      .map((i) => ({
        po_item_id: i.id,
        received_quantity: receiveQtys[i.id] || 0,
        ...(batchNumbers[i.id]?.trim() && { batch_number: batchNumbers[i.id].trim() }),
        ...(mfgDates[i.id] && { manufacturing_date: mfgDates[i.id] }),
        ...(expiryDates[i.id] && { expiry_date: expiryDates[i.id] }),
      }));
    if (items.length === 0) return;
    receiveMut.mutate({ id: poId, data: { items } }, { onSuccess: () => {
      setReceiving(false);
      setReceiveQtys({});
      setBatchNumbers({});
      setMfgDates({});
      setExpiryDates({});
    } });
  };

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button onClick={() => router.back()} className="p-2 rounded-xl bg-white border border-gray-200 hover:bg-gray-50"><ArrowLeft size={18} className="text-gray-500" /></button>
          <div>
            <h1 className="text-xl font-bold text-gray-900 flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center shadow-lg shadow-blue-200"><FileText className="text-white" size={20} /></div>
              {po.po_number}
            </h1>
            <p className="text-sm text-gray-400 mt-0.5 ml-[52px]">Created {new Date(po.created_at).toLocaleDateString()}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <StatusBadge status={po.status} />
          {canSubmit && <button onClick={() => handleStatusChange('PENDING_APPROVAL')} disabled={statusMut.isPending} className="flex items-center gap-1.5 px-4 py-2 bg-violet-600 text-white rounded-xl text-sm font-bold hover:bg-violet-700 disabled:opacity-50"><Check size={15} /> Submit for Approval</button>}
          {canApprove && <button onClick={() => handleStatusChange('APPROVED')} disabled={statusMut.isPending} className="flex items-center gap-1.5 px-4 py-2 bg-blue-600 text-white rounded-xl text-sm font-bold hover:bg-blue-700 disabled:opacity-50"><Check size={15} /> Approve Order</button>}
          {canMarkOrdered && <button onClick={() => handleStatusChange('ORDERED')} disabled={statusMut.isPending} className="flex items-center gap-1.5 px-4 py-2 bg-indigo-600 text-white rounded-xl text-sm font-bold hover:bg-indigo-700 disabled:opacity-50"><Truck size={15} /> Mark as Ordered</button>}
          {canReceive && !receiving && <button onClick={() => setReceiving(true)} className="flex items-center gap-1.5 px-4 py-2 bg-emerald-600 text-white rounded-xl text-sm font-bold hover:bg-emerald-700"><Package size={15} /> Receive Stock</button>}
          {canCancel && <button onClick={() => handleStatusChange('CANCELLED')} disabled={statusMut.isPending} className="flex items-center gap-1.5 px-4 py-2 border border-red-200 text-red-600 rounded-xl text-sm font-semibold hover:bg-red-50 disabled:opacity-50"><XCircle size={15} /> Cancel</button>}
        </div>
      </div>

      {/* Info Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-gray-100 p-4 shadow-sm">
          <div className="flex items-center gap-2 mb-2"><User size={14} className="text-teal-500" /><span className="text-xs font-semibold text-gray-500 uppercase">Supplier</span></div>
          <p className="text-sm font-bold text-gray-800">{po.supplier?.name || '—'}</p>
        </div>
        <div className="bg-white rounded-2xl border border-gray-100 p-4 shadow-sm">
          <div className="flex items-center gap-2 mb-2"><Warehouse size={14} className="text-blue-500" /><span className="text-xs font-semibold text-gray-500 uppercase">Warehouse</span></div>
          <p className="text-sm font-bold text-gray-800">{po.warehouse?.name || '—'}</p>
        </div>
        <div className="bg-white rounded-2xl border border-gray-100 p-4 shadow-sm">
          <div className="flex items-center gap-2 mb-2"><Package size={14} className="text-violet-500" /><span className="text-xs font-semibold text-gray-500 uppercase">Items</span></div>
          <p className="text-sm font-bold text-gray-800">{po.items?.length || 0} line items</p>
        </div>
        <div className="bg-white rounded-2xl border border-gray-100 p-4 shadow-sm">
          <div className="flex items-center gap-2 mb-2"><DollarSign size={14} className="text-emerald-500" /><span className="text-xs font-semibold text-gray-500 uppercase">Total</span></div>
          <p className="text-sm font-bold text-gray-800">৳{Number(po.total_amount).toLocaleString()}</p>
        </div>
      </div>

      {po.notes && <div className="bg-white rounded-2xl border border-gray-100 p-4 shadow-sm"><p className="text-xs text-gray-400 uppercase font-semibold mb-1">Notes</p><p className="text-sm text-gray-700">{po.notes}</p></div>}

      {/* Line Items Table */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100 bg-gradient-to-r from-gray-50 to-white">
          <h3 className="text-sm font-bold text-gray-800 uppercase tracking-wide">Line Items</h3>
        </div>
        <table className="w-full">
          <thead><tr className="border-b border-gray-100">
            <th className="text-left text-xs font-semibold text-gray-500 uppercase px-5 py-3">Variant</th>
            <th className="text-left text-xs font-semibold text-gray-500 uppercase px-5 py-3">Ordered</th>
            <th className="text-left text-xs font-semibold text-gray-500 uppercase px-5 py-3">Received</th>
            <th className="text-left text-xs font-semibold text-gray-500 uppercase px-5 py-3">Unit Cost</th>
            <th className="text-left text-xs font-semibold text-gray-500 uppercase px-5 py-3">Line Total</th>
            {receiving && <th className="text-left text-xs font-semibold text-gray-500 uppercase px-5 py-3">Receive Now</th>}
          </tr></thead>
          <tbody>
            {(po.items || []).flatMap((item) => {
              const outstanding = item.quantity - item.received_quantity;
              const hasOutstanding = outstanding > 0;
              const isReceivingThisItem = (receiveQtys[item.id] || 0) > 0;

              return [
                <tr key={item.id} className="border-b border-gray-50">
                  <td className="px-5 py-3.5">
                    <p className="text-sm font-semibold text-gray-800">{item.variant?.name || `Variant #${item.variant?.id}`}</p>
                    {item.variant?.sku && <p className="text-[11px] text-gray-400">SKU: {item.variant.sku}</p>}
                  </td>
                  <td className="px-5 py-3.5 text-sm font-bold text-gray-800">{item.quantity}</td>
                  <td className="px-5 py-3.5">
                    <span className={`text-sm font-semibold ${item.received_quantity >= item.quantity ? 'text-emerald-600' : item.received_quantity > 0 ? 'text-amber-600' : 'text-gray-400'}`}>
                      {item.received_quantity} / {item.quantity}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 text-sm text-gray-700">৳{Number(item.unit_cost).toLocaleString()}</td>
                  <td className="px-5 py-3.5 text-sm font-bold text-gray-800">৳{Number(item.total_cost || item.quantity * item.unit_cost).toLocaleString()}</td>
                  {receiving && (
                    <td className="px-5 py-3.5">
                      <input type="number" min="0" max={outstanding} value={receiveQtys[item.id] || ''} onChange={(e) => setReceiveQtys((p) => ({ ...p, [item.id]: Math.min(Number(e.target.value), outstanding) }))}
                        className="w-20 px-3 py-2 border border-gray-200 rounded-xl text-sm text-gray-900 focus:outline-none focus:border-emerald-300" placeholder="0" disabled={outstanding <= 0} />
                    </td>
                  )}
                </tr>,
                receiving && hasOutstanding && isReceivingThisItem && (
                  <tr key={`batch-${item.id}`} className="bg-gray-50/50 border-b border-gray-100">
                    <td colSpan={receiving ? 6 : 5} className="px-5 py-3">
                      <div className="flex flex-wrap gap-4 items-center">
                        <span className="text-xs font-bold text-gray-500 uppercase tracking-wide text-gray-500">Batch Details:</span>
                        <div className="flex items-center gap-2">
                          <label className="text-xs text-gray-400">Batch #</label>
                          <input type="text" placeholder="Auto-generated if empty" value={batchNumbers[item.id] || ''} onChange={(e) => setBatchNumbers((p) => ({ ...p, [item.id]: e.target.value }))}
                            className="px-3 py-1.5 border border-gray-200 rounded-lg text-xs bg-white focus:outline-none focus:border-emerald-300" />
                        </div>
                        <div className="flex items-center gap-2">
                          <label className="text-xs text-gray-400">Mfg Date</label>
                          <input type="date" value={mfgDates[item.id] || ''} onChange={(e) => setMfgDates((p) => ({ ...p, [item.id]: e.target.value }))}
                            className="px-3 py-1.5 border border-gray-200 rounded-lg text-xs bg-white focus:outline-none focus:border-emerald-300 text-gray-700" />
                        </div>
                        <div className="flex items-center gap-2">
                          <label className="text-xs text-gray-400">Expiry Date</label>
                          <input type="date" value={expiryDates[item.id] || ''} onChange={(e) => setExpiryDates((p) => ({ ...p, [item.id]: e.target.value }))}
                            className="px-3 py-1.5 border border-gray-200 rounded-lg text-xs bg-white focus:outline-none focus:border-emerald-300 text-gray-700" />
                        </div>
                      </div>
                    </td>
                  </tr>
                )
              ];
            })}
          </tbody>
        </table>
        {receiving && (
          <div className="flex justify-end gap-3 px-6 py-4 border-t border-gray-100 bg-emerald-50/50">
            <button onClick={() => setReceiving(false)} className="px-5 py-2.5 border border-gray-200 rounded-xl text-sm font-semibold text-gray-600 hover:bg-white">Cancel</button>
            <button onClick={handleReceive} disabled={receiveMut.isPending || Object.values(receiveQtys).every((v) => !v)}
              className="flex items-center gap-2 px-6 py-2.5 bg-gradient-to-r from-emerald-600 to-emerald-500 text-white rounded-xl text-sm font-bold disabled:from-gray-300 disabled:to-gray-300 shadow-lg shadow-emerald-200 disabled:shadow-none">
              {receiveMut.isPending ? <Loader2 className="animate-spin" size={15} /> : <Truck size={15} />}
              {receiveMut.isPending ? 'Receiving...' : 'Confirm Receipt'}
            </button>
          </div>
        )}
      </div>

      {/* Timeline */}
      <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm">
        <h3 className="text-sm font-bold text-gray-800 uppercase tracking-wide mb-4 flex items-center gap-2"><Clock size={16} className="text-gray-400" /> Timeline</h3>
        <div className="space-y-3">
          <div className="flex items-center gap-3"><span className="w-2 h-2 rounded-full bg-gray-400" /><span className="text-xs text-gray-600">Created {new Date(po.created_at).toLocaleString()}</span></div>
          {po.approved_at && <div className="flex items-center gap-3"><span className="w-2 h-2 rounded-full bg-blue-500" /><span className="text-xs text-gray-600">Approved {new Date(po.approved_at).toLocaleString()}{po.approved_by ? ` by ${po.approved_by.name}` : ''}</span></div>}
          {po.ordered_at && <div className="flex items-center gap-3"><span className="w-2 h-2 rounded-full bg-indigo-500" /><span className="text-xs text-gray-600">Ordered {new Date(po.ordered_at).toLocaleString()}</span></div>}
          {po.received_at && <div className="flex items-center gap-3"><span className="w-2 h-2 rounded-full bg-emerald-500" /><span className="text-xs text-gray-600">Received {new Date(po.received_at).toLocaleString()}</span></div>}
        </div>
      </div>
    </div>
  );
}

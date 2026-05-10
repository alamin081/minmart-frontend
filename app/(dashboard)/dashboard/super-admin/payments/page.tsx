/**
 * Payments Page — View payments by searching order ID
 */
'use client';

import { useState } from 'react';
import { PageHeader } from '@/components/shared/PageHeader';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { paymentApi } from '@/lib/api';
import { showToast } from '@/lib/utils/toast';
import { getApiErrorMessage } from '@/lib/utils/error';
import type { Payment } from '@/types/global.types';

export default function PaymentsPage() {
  const [orderId, setOrderId] = useState('');
  const [payment, setPayment] = useState<Payment | null>(null);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!orderId) return;
    setLoading(true); setSearched(true);
    try { setPayment(await paymentApi.getByOrder(Number(orderId))); }
    catch (e) { setPayment(null); showToast.error(getApiErrorMessage(e)); }
    finally { setLoading(false); }
  };

  const fmt = (n: number) => `৳${n.toLocaleString('en-BD')}`;

  return (
    <div className="space-y-6">
      <PageHeader title="Payments" description="View payment details by order"
        breadcrumbs={[{ label: 'Dashboard', href: '/dashboard/super-admin' }, { label: 'Payments' }]} />

      <form onSubmit={handleSearch} className="flex gap-3 max-w-md">
        <input type="number" value={orderId} onChange={(e) => setOrderId(e.target.value)}
          placeholder="Enter Order ID" className="flex-1 px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
        <button type="submit" disabled={loading}
          className="px-6 py-2.5 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors">
          {loading ? 'Searching...' : 'Search'}
        </button>
      </form>

      {searched && !loading && (
        payment ? (
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 max-w-lg space-y-4">
            <div className="flex items-center gap-3">
              <h3 className="text-lg font-semibold">Payment Details</h3>
              <StatusBadge status={payment.status} />
            </div>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div><span className="text-gray-500">Transaction ID</span><p className="font-mono font-medium">{payment.transaction_id}</p></div>
              <div><span className="text-gray-500">Amount</span><p className="font-bold text-lg">{fmt(payment.amount)}</p></div>
              <div><span className="text-gray-500">Currency</span><p>{payment.currency}</p></div>
              <div><span className="text-gray-500">Method</span><p>{payment.payment_method || '—'}</p></div>
              <div><span className="text-gray-500">Created</span><p>{new Date(payment.created_at).toLocaleString()}</p></div>
              {payment.paid_at && <div><span className="text-gray-500">Paid At</span><p>{new Date(payment.paid_at).toLocaleString()}</p></div>}
            </div>
          </div>
        ) : (
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-12 text-center text-gray-500">
            No payment found for this order
          </div>
        )
      )}
    </div>
  );
}

/**
 * Deliveries Page — Assign agents, view delivery status
 */
'use client';

import { useState } from 'react';
import { PageHeader } from '@/components/shared/PageHeader';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { deliveryApi, userApi } from '@/lib/api';
import { showToast } from '@/lib/utils/toast';
import { getApiErrorMessage } from '@/lib/utils/error';
import type { Delivery } from '@/types/global.types';

export default function DeliveriesPage() {
  const [orderId, setOrderId] = useState('');
  const [delivery, setDelivery] = useState<Delivery | null>(null);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [assignForm, setAssignForm] = useState({ order_id: '', agent_id: '' });
  const [assigning, setAssigning] = useState(false);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!orderId) return;
    setLoading(true); setSearched(true);
    try { setDelivery(await deliveryApi.getByOrder(Number(orderId))); }
    catch { setDelivery(null); }
    finally { setLoading(false); }
  };

  const handleAssign = async (e: React.FormEvent) => {
    e.preventDefault(); setAssigning(true);
    try {
      await deliveryApi.assignAgent({ order_id: Number(assignForm.order_id), agent_id: Number(assignForm.agent_id) });
      showToast.success('Delivery agent assigned!');
      setAssignForm({ order_id: '', agent_id: '' });
    } catch (e) { showToast.error(getApiErrorMessage(e)); }
    finally { setAssigning(false); }
  };

  return (
    <div className="space-y-6">
      <PageHeader title="Deliveries" description="Manage delivery assignments and tracking"
        breadcrumbs={[{ label: 'Dashboard', href: '/dashboard/super-admin' }, { label: 'Deliveries' }]} />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Assign Agent */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold mb-4">Assign Delivery Agent</h3>
          <form onSubmit={handleAssign} className="space-y-4">
            <div><label className="block text-sm font-medium text-gray-700 mb-1">Order ID</label>
              <input type="number" value={assignForm.order_id} onChange={(e) => setAssignForm(f => ({ ...f, order_id: e.target.value }))}
                required className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" /></div>
            <div><label className="block text-sm font-medium text-gray-700 mb-1">Agent User ID</label>
              <input type="number" value={assignForm.agent_id} onChange={(e) => setAssignForm(f => ({ ...f, agent_id: e.target.value }))}
                required className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" /></div>
            <button type="submit" disabled={assigning}
              className="w-full px-4 py-2.5 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors">
              {assigning ? 'Assigning...' : 'Assign Agent'}
            </button>
          </form>
        </div>

        {/* Search Delivery */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold mb-4">Track Delivery</h3>
          <form onSubmit={handleSearch} className="flex gap-3 mb-4">
            <input type="number" value={orderId} onChange={(e) => setOrderId(e.target.value)} placeholder="Order ID"
              className="flex-1 px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
            <button type="submit" disabled={loading} className="px-4 py-2.5 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700 disabled:opacity-50">
              {loading ? '...' : 'Track'}
            </button>
          </form>
          {searched && (delivery ? (
            <div className="space-y-3 text-sm">
              <div className="flex items-center gap-2"><span className="text-gray-500">Status:</span><StatusBadge status={delivery.status} /></div>
              <div><span className="text-gray-500">Agent:</span> {delivery.agent?.full_name || `ID: ${delivery.agent_id}`}</div>
              {delivery.assigned_at && <div><span className="text-gray-500">Assigned:</span> {new Date(delivery.assigned_at).toLocaleString()}</div>}
              {delivery.accepted_at && <div><span className="text-gray-500">Accepted:</span> {new Date(delivery.accepted_at).toLocaleString()}</div>}
              {delivery.picked_up_at && <div><span className="text-gray-500">Picked Up:</span> {new Date(delivery.picked_up_at).toLocaleString()}</div>}
              {delivery.delivered_at && <div><span className="text-gray-500">Delivered:</span> {new Date(delivery.delivered_at).toLocaleString()}</div>}
            </div>
          ) : <p className="text-sm text-gray-500">No delivery found for this order</p>)}
        </div>
      </div>
    </div>
  );
}

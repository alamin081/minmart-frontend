/**
 * Coupons Management — CRUD for Admin Dashboard
 */
'use client';

import { useEffect, useState } from 'react';
import { RoleGuard } from '@/lib/auth/role-guard';
import { PageHeader } from '@/components/shared/PageHeader';
import { DataTable } from '@/components/shared/DataTable';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { ConfirmDialog } from '@/components/shared/ConfirmDialog';
import { couponApi } from '@/lib/api';
import { showToast } from '@/lib/utils/toast';
import { getApiErrorMessage } from '@/lib/utils/error';
import type { Coupon, CreateCouponRequest } from '@/types/coupon.types';
import type { DiscountType } from '@/types/api.types';

export default function AdminCouponsPage() {
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editTarget, setEditTarget] = useState<Coupon | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Coupon | null>(null);
  const [actionLoading, setActionLoading] = useState(false);
  const [form, setForm] = useState({ code: '', description: '', discount_type: 'PERCENTAGE' as DiscountType, discount_value: '', min_order_amount: '', max_discount_amount: '', usage_limit: '', per_user_limit: '1', valid_from: '', valid_until: '', is_active: true, target_segment: '' });

  const load = async () => { setLoading(true); try { const d = await couponApi.getAll(); setCoupons(Array.isArray(d) ? d : []); } catch(e){ showToast.error(getApiErrorMessage(e)); } finally { setLoading(false); } };
  useEffect(() => { load(); }, []);

  const openCreate = () => { setEditTarget(null); setForm({ code: '', description: '', discount_type: 'PERCENTAGE', discount_value: '', min_order_amount: '', max_discount_amount: '', usage_limit: '', per_user_limit: '1', valid_from: '', valid_until: '', is_active: true, target_segment: '' }); setShowForm(true); };
  const openEdit = (c: Coupon) => { setEditTarget(c); setForm({ code: c.code, description: c.description||'', discount_type: c.discount_type, discount_value: String(c.discount_value), min_order_amount: String(c.min_order_amount||''), max_discount_amount: c.max_discount_amount?String(c.max_discount_amount):'', usage_limit: c.usage_limit?String(c.usage_limit):'', per_user_limit: String(c.per_user_limit), valid_from: c.valid_from?.slice(0,16)||'', valid_until: c.valid_until?.slice(0,16)||'', is_active: c.is_active, target_segment: c.target_segment || '' }); setShowForm(true); };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault(); setActionLoading(true);
    try {
      const payload: CreateCouponRequest = { code: form.code.trim(), description: form.description.trim()||undefined, discount_type: form.discount_type, discount_value: parseFloat(form.discount_value), min_order_amount: form.min_order_amount?parseFloat(form.min_order_amount):undefined, max_discount_amount: form.max_discount_amount?parseFloat(form.max_discount_amount):undefined, usage_limit: form.usage_limit?parseInt(form.usage_limit):undefined, per_user_limit: parseInt(form.per_user_limit)||1, valid_from: new Date(form.valid_from).toISOString(), valid_until: new Date(form.valid_until).toISOString(), is_active: form.is_active, target_segment: form.target_segment.trim() || undefined };
      if (editTarget) { await couponApi.update(editTarget.id, payload); showToast.success('Coupon updated'); }
      else { await couponApi.create(payload); showToast.success('Coupon created'); }
      setShowForm(false); load();
    } catch(e){ showToast.error(getApiErrorMessage(e)); } finally { setActionLoading(false); }
  };

  const handleDelete = async () => { if(!deleteTarget)return; setActionLoading(true); try { await couponApi.delete(deleteTarget.id); showToast.success('Coupon deleted'); setDeleteTarget(null); load(); } catch(e){ showToast.error(getApiErrorMessage(e)); } finally { setActionLoading(false); } };

  const fmt = (n: number) => `৳${n.toLocaleString('en-BD')}`;
  const inputCls = "w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition";

  const columns = [
    { key: 'code', label: 'Code', render: (c: Coupon) => <span className="font-mono font-bold text-blue-700">{c.code}</span> },
    { key: 'type', label: 'Type', render: (c: Coupon) => <StatusBadge status={c.discount_type} /> },
    { key: 'value', label: 'Value', render: (c: Coupon) => c.discount_type === 'PERCENTAGE' ? `${c.discount_value}%` : fmt(c.discount_value) },
    { key: 'target', label: 'Target Segment', render: (c: Coupon) => c.target_segment ? <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-50 text-amber-700 border border-amber-200">{c.target_segment}</span> : <span className="text-gray-400 text-xs">All Users</span> },
    { key: 'usage', label: 'Usage', render: (c: Coupon) => `${c.used_count}/${c.usage_limit || '∞'}` },
    { key: 'valid', label: 'Valid Until', render: (c: Coupon) => new Date(c.valid_until).toLocaleDateString() },
    { key: 'active', label: 'Active', render: (c: Coupon) => c.is_active ? <span className="text-green-600 font-medium">Yes</span> : <span className="text-gray-400">No</span> },
    { key: 'actions', label: '', render: (c: Coupon) => (
      <div className="flex gap-2">
        <button onClick={(e) => { e.stopPropagation(); openEdit(c); }} className="text-xs px-2 py-1 bg-blue-100 text-blue-700 rounded hover:bg-blue-200">Edit</button>
        <button onClick={(e) => { e.stopPropagation(); setDeleteTarget(c); }} className="text-xs px-2 py-1 bg-red-100 text-red-700 rounded hover:bg-red-200">Delete</button>
      </div>
    )},
  ];

  return (
    <RoleGuard allowedRoles={['ADMIN', 'SUPER_ADMIN']}>
      <div className="space-y-6">
        <PageHeader title="Coupons" description="Manage discount coupons"
          breadcrumbs={[{ label: 'Dashboard', href: '/dashboard/admin' }, { label: 'Coupons' }]}
          actions={<button onClick={openCreate} className="px-4 py-2.5 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors">+ Add Coupon</button>} />

        <DataTable columns={columns} data={coupons} loading={loading} keyExtractor={(c) => c.id} emptyMessage="No coupons yet" />

        {showForm && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="fixed inset-0 bg-black/50" onClick={() => setShowForm(false)} />
            <div className="relative bg-white rounded-xl shadow-xl max-w-lg w-full p-6 max-h-[90vh] overflow-y-auto">
              <h3 className="text-lg font-semibold mb-4">{editTarget ? 'Edit Coupon' : 'Create Coupon'}</h3>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div><label className="block text-xs font-medium text-gray-700 mb-1">Code *</label><input value={form.code} onChange={e=>setForm(f=>({...f,code:e.target.value}))} required className={inputCls} /></div>
                  <div><label className="block text-xs font-medium text-gray-700 mb-1">Type *</label><select value={form.discount_type} onChange={e=>setForm(f=>({...f,discount_type:e.target.value as any}))} className={inputCls}><option value="PERCENTAGE">Percentage</option><option value="FIXED">Fixed</option></select></div>
                </div>
                <div><label className="block text-xs font-medium text-gray-700 mb-1">Description</label><input value={form.description} onChange={e=>setForm(f=>({...f,description:e.target.value}))} className={inputCls} /></div>
                <div className="grid grid-cols-3 gap-3">
                  <div><label className="block text-xs font-medium text-gray-700 mb-1">Value *</label><input type="number" step="0.01" value={form.discount_value} onChange={e=>setForm(f=>({...f,discount_value:e.target.value}))} required className={inputCls} /></div>
                  <div><label className="block text-xs font-medium text-gray-700 mb-1">Min Order</label><input type="number" step="0.01" value={form.min_order_amount} onChange={e=>setForm(f=>({...f,min_order_amount:e.target.value}))} className={inputCls} /></div>
                  <div><label className="block text-xs font-medium text-gray-700 mb-1">Max Discount</label><input type="number" step="0.01" value={form.max_discount_amount} onChange={e=>setForm(f=>({...f,max_discount_amount:e.target.value}))} className={inputCls} /></div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div><label className="block text-xs font-medium text-gray-700 mb-1">Valid From *</label><input type="datetime-local" value={form.valid_from} onChange={e=>setForm(f=>({...f,valid_from:e.target.value}))} required className={inputCls} /></div>
                  <div><label className="block text-xs font-medium text-gray-700 mb-1">Valid Until *</label><input type="datetime-local" value={form.valid_until} onChange={e=>setForm(f=>({...f,valid_until:e.target.value}))} required className={inputCls} /></div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div><label className="block text-xs font-medium text-gray-700 mb-1">Usage Limit</label><input type="number" value={form.usage_limit} onChange={e=>setForm(f=>({...f,usage_limit:e.target.value}))} className={inputCls} placeholder="Unlimited" /></div>
                  <div><label className="block text-xs font-medium text-gray-700 mb-1">Per User Limit</label><input type="number" value={form.per_user_limit} onChange={e=>setForm(f=>({...f,per_user_limit:e.target.value}))} className={inputCls} /></div>
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">Target Segment</label>
                  <select value={form.target_segment} onChange={e=>setForm(f=>({...f,target_segment:e.target.value}))} className={inputCls}>
                    <option value="">None (All Users)</option>
                    <option value="STUDENT">Student Only</option>
                    <option value="SENIOR_CITIZEN">Senior Citizen Only</option>
                  </select>
                </div>
                <label className="flex items-center gap-2"><input type="checkbox" checked={form.is_active} onChange={e=>setForm(f=>({...f,is_active:e.target.checked}))} className="w-4 h-4 rounded border-gray-300 text-blue-600" /><span className="text-sm">Active</span></label>
                <div className="flex gap-3 pt-2">
                  <button type="submit" disabled={actionLoading} className="px-6 py-2 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700 disabled:opacity-50">{actionLoading ? 'Saving...' : editTarget ? 'Update' : 'Create'}</button>
                  <button type="button" onClick={() => setShowForm(false)} className="px-6 py-2 bg-gray-100 text-gray-700 text-sm rounded-lg hover:bg-gray-200">Cancel</button>
                </div>
              </form>
            </div>
          </div>
        )}

        <ConfirmDialog open={!!deleteTarget} title="Delete Coupon" message={`Delete coupon "${deleteTarget?.code}"?`}
          confirmText="Delete" variant="danger" loading={actionLoading} onConfirm={handleDelete} onCancel={() => setDeleteTarget(null)} />
      </div>
    </RoleGuard>
  );
}

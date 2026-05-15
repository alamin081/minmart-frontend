/**
 * Supplier Management — List + Create/Edit modal
 */
'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useSuppliers, useCreateSupplier, useUpdateSupplier, useDeleteSupplier } from '@/modules/procurement/hooks';
import type { Supplier, CreateSupplierRequest } from '@/modules/procurement/types';
import { Plus, Edit, Trash2, ArrowLeft, Users, X, Save, Loader2, Phone, Mail, MapPin, Star, ToggleLeft, ToggleRight } from 'lucide-react';
import { ConfirmDialog } from '@/components/shared/ConfirmDialog';

function SupplierModal({ supplier, onClose, onSaved }: { supplier: Supplier | null; onClose: () => void; onSaved: () => void }) {
  const isEdit = !!supplier;
  const createMut = useCreateSupplier();
  const updateMut = useUpdateSupplier();
  const [form, setForm] = useState<CreateSupplierRequest>({
    name: supplier?.name || '', phone: supplier?.phone || '', email: supplier?.email || '',
    address: supplier?.address || '', contact_person: supplier?.contact_person || '',
    is_active: supplier?.is_active ?? true,
  });
  const u = (k: string, v: unknown) => setForm((p) => ({ ...p, [k]: v }));
  const inp = "w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm text-gray-900 focus:outline-none focus:border-teal-400 focus:ring-2 focus:ring-teal-100 transition-all placeholder:text-gray-300";
  const saving = createMut.isPending || updateMut.isPending;

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isEdit) updateMut.mutate({ id: supplier!.id, data: form }, { onSuccess: onSaved });
    else createMut.mutate(form, { onSuccess: onSaved });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm" onClick={onClose}>
      <div className="bg-white rounded-2xl w-full max-w-lg mx-4 shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 bg-gradient-to-r from-teal-50 to-white rounded-t-2xl">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-teal-100 flex items-center justify-center"><Users className="text-teal-600" size={20} /></div>
            <h2 className="text-lg font-bold text-gray-800">{isEdit ? 'Edit Supplier' : 'New Supplier'}</h2>
          </div>
          <button onClick={onClose} className="p-2 rounded-xl hover:bg-gray-100"><X size={18} /></button>
        </div>
        <form onSubmit={submit} className="p-6 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2"><label className="block text-sm font-semibold text-gray-700 mb-1.5">Company Name <span className="text-red-500">*</span></label><input value={form.name} onChange={(e) => u('name', e.target.value)} required className={inp} placeholder="ABC Trading Ltd" /></div>
            <div><label className="block text-sm font-semibold text-gray-700 mb-1.5">Contact Person</label><input value={form.contact_person || ''} onChange={(e) => u('contact_person', e.target.value)} className={inp} placeholder="John Doe" /></div>
            <div><label className="block text-sm font-semibold text-gray-700 mb-1.5">Phone</label><input value={form.phone || ''} onChange={(e) => u('phone', e.target.value)} className={inp} placeholder="+880 1XXX-XXXXXX" /></div>
            <div className="col-span-2"><label className="block text-sm font-semibold text-gray-700 mb-1.5">Email</label><input type="email" value={form.email || ''} onChange={(e) => u('email', e.target.value)} className={inp} placeholder="supplier@example.com" /></div>
            <div className="col-span-2"><label className="block text-sm font-semibold text-gray-700 mb-1.5">Address</label><textarea value={form.address || ''} onChange={(e) => u('address', e.target.value)} rows={2} className={inp + ' resize-none'} placeholder="Full address" /></div>
          </div>
          <button type="button" onClick={() => u('is_active', !form.is_active)} className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all ${form.is_active ? 'bg-emerald-50 text-emerald-700 border-2 border-emerald-200' : 'bg-gray-50 text-gray-500 border-2 border-gray-100'}`}>
            {form.is_active ? <ToggleRight size={18} /> : <ToggleLeft size={18} />} {form.is_active ? 'Active' : 'Inactive'}
          </button>
          <div className="flex justify-end gap-3 pt-3 border-t border-gray-100">
            <button type="button" onClick={onClose} className="px-5 py-2.5 border border-gray-200 rounded-xl text-sm font-semibold text-gray-600 hover:bg-gray-50">Cancel</button>
            <button type="submit" disabled={saving || !form.name.trim()} className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-teal-600 to-teal-500 text-white rounded-xl text-sm font-bold disabled:from-gray-300 disabled:to-gray-300 shadow-lg shadow-teal-200 disabled:shadow-none transition-all">
              {saving ? <Loader2 className="animate-spin" size={15} /> : <Save size={15} />} {saving ? 'Saving...' : isEdit ? 'Update' : 'Create'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function SuppliersPage() {
  const { data: suppliers, isLoading } = useSuppliers();
  const deleteMut = useDeleteSupplier();
  const [modal, setModal] = useState<{ open: boolean; supplier: Supplier | null }>({ open: false, supplier: null });
  const [deleteTarget, setDeleteTarget] = useState<{ id: number; name: string } | null>(null);
  const [search, setSearch] = useState('');

  const filtered = (suppliers || []).filter((s) => s.name.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link href="/dashboard/admin/procurement" className="p-2 rounded-xl bg-white border border-gray-200 hover:bg-gray-50"><ArrowLeft size={18} className="text-gray-500" /></Link>
          <div>
            <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-teal-500 to-teal-600 flex items-center justify-center shadow-lg shadow-teal-200"><Users className="text-white" size={22} /></div>
              Suppliers
            </h1>
            <p className="text-sm text-gray-400 mt-1 ml-[52px]">{suppliers?.length || 0} suppliers</p>
          </div>
        </div>
        <button onClick={() => setModal({ open: true, supplier: null })} className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-teal-600 to-teal-500 text-white rounded-xl text-sm font-bold shadow-lg shadow-teal-200 hover:from-teal-700 hover:to-teal-600 transition-all">
          <Plus size={18} /> New Supplier
        </button>
      </div>

      <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search suppliers..." className="w-full max-w-sm px-4 py-2.5 border border-gray-200 rounded-xl text-sm text-gray-900 focus:outline-none focus:border-teal-300 focus:ring-2 focus:ring-teal-100 placeholder:text-gray-300" />

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <table className="w-full">
          <thead><tr className="border-b border-gray-100 bg-gradient-to-r from-gray-50 to-white">
            <th className="text-left text-xs font-semibold text-gray-500 uppercase px-5 py-3">Supplier</th>
            <th className="text-left text-xs font-semibold text-gray-500 uppercase px-5 py-3">Contact</th>
            <th className="text-left text-xs font-semibold text-gray-500 uppercase px-5 py-3">Phone</th>
            <th className="text-left text-xs font-semibold text-gray-500 uppercase px-5 py-3">Rating</th>
            <th className="text-left text-xs font-semibold text-gray-500 uppercase px-5 py-3">Status</th>
            <th className="text-right text-xs font-semibold text-gray-500 uppercase px-5 py-3">Actions</th>
          </tr></thead>
          <tbody>
            {isLoading ? Array.from({ length: 5 }).map((_, i) => (
              <tr key={i} className="border-b border-gray-50 animate-pulse">
                <td className="px-5 py-4"><div className="h-4 bg-gray-100 rounded w-32" /></td>
                <td className="px-5 py-4"><div className="h-3 bg-gray-100 rounded w-24" /></td>
                <td className="px-5 py-4"><div className="h-3 bg-gray-100 rounded w-20" /></td>
                <td className="px-5 py-4"><div className="h-3 bg-gray-100 rounded w-12" /></td>
                <td className="px-5 py-4"><div className="h-5 bg-gray-100 rounded-full w-16" /></td>
                <td className="px-5 py-4"><div className="h-3 bg-gray-100 rounded w-16 ml-auto" /></td>
              </tr>
            )) : filtered.length === 0 ? (
              <tr><td colSpan={6} className="text-center py-16">
                <Users className="mx-auto text-gray-300 mb-3" size={28} />
                <p className="text-sm font-semibold text-gray-500">No suppliers found</p>
                <button onClick={() => setModal({ open: true, supplier: null })} className="mt-3 text-sm text-teal-600 hover:underline font-semibold">Create your first supplier →</button>
              </td></tr>
            ) : filtered.map((s) => (
              <tr key={s.id} className="border-b border-gray-50 hover:bg-teal-50/30 transition-colors">
                <td className="px-5 py-3.5">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-teal-50 to-teal-100 flex items-center justify-center"><Users className="text-teal-500" size={15} /></div>
                    <div><p className="text-sm font-semibold text-gray-800">{s.name}</p>{s.email && <p className="text-[11px] text-gray-400 flex items-center gap-1"><Mail size={10} /> {s.email}</p>}</div>
                  </div>
                </td>
                <td className="px-5 py-3.5 text-sm text-gray-600">{s.contact_person || '—'}</td>
                <td className="px-5 py-3.5 text-sm text-gray-600">{s.phone || '—'}</td>
                <td className="px-5 py-3.5"><div className="flex items-center gap-1"><Star size={12} className="text-amber-400 fill-amber-400" /><span className="text-sm text-gray-700">{Number(s.rating).toFixed(1)}</span></div></td>
                <td className="px-5 py-3.5"><span className={`text-[11px] font-semibold px-2.5 py-1 rounded-full ${s.is_active ? 'bg-emerald-50 text-emerald-700' : 'bg-gray-100 text-gray-500'}`}>{s.is_active ? 'Active' : 'Inactive'}</span></td>
                <td className="px-5 py-3.5">
                  <div className="flex items-center justify-end gap-1">
                    <button onClick={() => setModal({ open: true, supplier: s })} className="p-2 rounded-lg hover:bg-gray-100 text-gray-400 hover:text-teal-600 transition-colors"><Edit size={15} /></button>
                    <button onClick={() => setDeleteTarget({ id: s.id, name: s.name })} className="p-2 rounded-lg hover:bg-gray-100 text-gray-400 hover:text-red-600 transition-colors"><Trash2 size={15} /></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {modal.open && <SupplierModal supplier={modal.supplier} onClose={() => setModal({ open: false, supplier: null })} onSaved={() => setModal({ open: false, supplier: null })} />}
      <ConfirmDialog open={!!deleteTarget} title="Delete Supplier" message={`Delete "${deleteTarget?.name}"? This cannot be undone.`}
        confirmText="Delete" variant="danger" loading={deleteMut.isPending}
        onConfirm={() => { if (deleteTarget) deleteMut.mutate(deleteTarget.id, { onSuccess: () => setDeleteTarget(null) }); }}
        onCancel={() => setDeleteTarget(null)} />
    </div>
  );
}

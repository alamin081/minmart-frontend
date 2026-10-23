/**
 * Warehouse Management Page — CRUD with modal
 */
'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useWarehouses, useCreateWarehouse, useUpdateWarehouse } from '@/modules/inventory/hooks';
import type { Warehouse, CreateWarehouseRequest } from '@/modules/inventory/types';
import { Plus, Edit, Warehouse as WHIcon, X, Save, Loader2, ArrowLeft, ToggleLeft, ToggleRight, MapPin } from 'lucide-react';

function WarehouseModal({ warehouse, onClose, onSaved }: { warehouse: Warehouse | null; onClose: () => void; onSaved: () => void }) {
  const isEdit = !!warehouse;
  const createMut = useCreateWarehouse();
  const updateMut = useUpdateWarehouse();
  const [form, setForm] = useState<CreateWarehouseRequest>({
    name: warehouse?.name || '', code: warehouse?.code || '',
    location: warehouse?.location || '', address: warehouse?.address || '',
    is_active: warehouse?.is_active ?? true,
  });
  const update = (k: string, v: unknown) => setForm((p) => ({ ...p, [k]: v }));
  const inputCls = "w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm text-gray-900 focus:outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100 transition-all placeholder:text-gray-300";
  const saving = createMut.isPending || updateMut.isPending;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isEdit) updateMut.mutate({ id: warehouse!.id, data: form }, { onSuccess: onSaved });
    else createMut.mutate(form, { onSuccess: onSaved });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm" onClick={onClose}>
      <div className="bg-white rounded-2xl w-full max-w-lg mx-4 shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 bg-gradient-to-r from-blue-50 to-white rounded-t-2xl">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-100 flex items-center justify-center"><WHIcon className="text-blue-600" size={20} /></div>
            <h2 className="text-lg font-bold text-gray-800">{isEdit ? 'Edit Warehouse' : 'Create Warehouse'}</h2>
          </div>
          <button onClick={onClose} className="p-2 rounded-xl hover:bg-gray-100"><X size={18} /></button>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">Name <span className="text-red-500">*</span></label>
              <input value={form.name} onChange={(e) => update('name', e.target.value)} required className={inputCls} placeholder="Dhaka Central" />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">Code <span className="text-red-500">*</span></label>
              <input value={form.code} onChange={(e) => update('code', e.target.value.toUpperCase())} required className={inputCls + ' font-mono'} placeholder="DHK-01" />
            </div>
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">Location / Region</label>
            <input value={form.location || ''} onChange={(e) => update('location', e.target.value)} className={inputCls} placeholder="Dhaka, Bangladesh" />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">Address</label>
            <textarea value={form.address || ''} onChange={(e) => update('address', e.target.value)} rows={2} className={inputCls + ' resize-none'} placeholder="Full warehouse address" />
          </div>
          <div>
            <button type="button" onClick={() => update('is_active', !form.is_active)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all ${form.is_active ? 'bg-emerald-50 text-emerald-700 border-2 border-emerald-200' : 'bg-gray-50 text-gray-500 border-2 border-gray-100'}`}>
              {form.is_active ? <ToggleRight size={18} /> : <ToggleLeft size={18} />}
              {form.is_active ? 'Active' : 'Inactive'}
            </button>
          </div>
          <div className="flex justify-end gap-3 pt-3 border-t border-gray-100">
            <button type="button" onClick={onClose} className="px-5 py-2.5 border border-gray-200 rounded-xl text-sm font-semibold text-gray-600 hover:bg-gray-50">Cancel</button>
            <button type="submit" disabled={saving || !form.name.trim() || !form.code.trim()}
              className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-blue-600 to-blue-500 text-white rounded-xl text-sm font-bold disabled:from-gray-300 disabled:to-gray-300 shadow-lg shadow-blue-200 disabled:shadow-none transition-all">
              {saving ? <Loader2 className="animate-spin" size={15} /> : <Save size={15} />}
              {saving ? 'Saving...' : isEdit ? 'Update' : 'Create'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function WarehousesPage() {
  const { data: warehouses, isLoading } = useWarehouses();
  const [modal, setModal] = useState<{ open: boolean; warehouse: Warehouse | null }>({ open: false, warehouse: null });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link href="/dashboard/super-admin/inventory" className="p-2 rounded-xl bg-white border border-gray-200 hover:bg-gray-50 transition-colors"><ArrowLeft size={18} className="text-gray-500" /></Link>
          <div>
            <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center shadow-lg shadow-blue-200"><WHIcon className="text-white" size={22} /></div>
              Warehouses
            </h1>
            <p className="text-sm text-gray-400 mt-1 ml-[52px]">{warehouses?.length || 0} warehouses</p>
          </div>
        </div>
        <button onClick={() => setModal({ open: true, warehouse: null })}
          className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-blue-600 to-blue-500 text-white rounded-xl text-sm font-bold hover:from-blue-700 hover:to-blue-600 transition-all shadow-lg shadow-blue-200">
          <Plus size={18} /> New Warehouse
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {isLoading ? Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="bg-white rounded-2xl border border-gray-100 p-6 animate-pulse">
            <div className="flex items-center gap-3 mb-4"><div className="w-12 h-12 bg-gray-100 rounded-xl" /><div><div className="h-4 bg-gray-100 rounded w-28 mb-1" /><div className="h-3 bg-gray-100 rounded w-16" /></div></div>
            <div className="h-3 bg-gray-100 rounded w-full mt-3" />
          </div>
        )) : !warehouses || warehouses.length === 0 ? (
          <div className="col-span-full bg-white rounded-2xl border-2 border-dashed border-gray-200 p-16 text-center">
            <WHIcon className="mx-auto text-gray-300 mb-4" size={36} />
            <h4 className="text-sm font-bold text-gray-700">No warehouses yet</h4>
            <p className="text-xs text-gray-400 mt-1">Create your first warehouse to start managing inventory</p>
            <button onClick={() => setModal({ open: true, warehouse: null })} className="mt-4 px-5 py-2.5 bg-blue-600 text-white rounded-xl text-sm font-bold hover:bg-blue-700">
              <Plus size={14} className="inline mr-1" /> Create Warehouse
            </button>
          </div>
        ) : warehouses.map((w) => (
          <div key={w.id} className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm hover:shadow-md hover:border-blue-200 transition-all group">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-50 to-blue-100 flex items-center justify-center">
                  <WHIcon className="text-blue-500" size={22} />
                </div>
                <div>
                  <h3 className="text-base font-bold text-gray-800">{w.name}</h3>
                  <code className="text-xs text-gray-400 font-mono">{w.code}</code>
                </div>
              </div>
              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${w.is_active ? 'bg-emerald-50 text-emerald-700' : 'bg-gray-100 text-gray-500'}`}>{w.is_active ? 'ACTIVE' : 'INACTIVE'}</span>
            </div>
            {w.location && (
              <p className="text-xs text-gray-400 flex items-center gap-1 mb-2"><MapPin size={12} /> {w.location}</p>
            )}
            {w.address && <p className="text-xs text-gray-400 line-clamp-2">{w.address}</p>}
            <div className="flex justify-end mt-4 pt-3 border-t border-gray-50">
              <button onClick={() => setModal({ open: true, warehouse: w })}
                className="flex items-center gap-1.5 text-xs text-blue-600 font-semibold hover:text-blue-700 opacity-0 group-hover:opacity-100 transition-all">
                <Edit size={13} /> Edit
              </button>
            </div>
          </div>
        ))}
      </div>

      {modal.open && <WarehouseModal warehouse={modal.warehouse} onClose={() => setModal({ open: false, warehouse: null })} onSaved={() => setModal({ open: false, warehouse: null })} />}
    </div>
  );
}

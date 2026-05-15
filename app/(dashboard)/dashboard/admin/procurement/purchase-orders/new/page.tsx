/**
 * Create Purchase Order — Multi-item PO form
 */
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useSuppliers } from '@/modules/procurement/hooks';
import { useWarehouses } from '@/modules/inventory/hooks';
import { useCreatePO } from '@/modules/procurement/hooks';
import type { CreatePOItemRequest } from '@/modules/procurement/types';
import { ArrowLeft, FileText, Plus, Trash2, Save, Loader2 } from 'lucide-react';

export default function CreatePOPage() {
  const router = useRouter();
  const { data: suppliers } = useSuppliers();
  const { data: warehouses } = useWarehouses();
  const createMut = useCreatePO();

  const [supplierId, setSupplierId] = useState(0);
  const [warehouseId, setWarehouseId] = useState(0);
  const [notes, setNotes] = useState('');
  const [items, setItems] = useState<(CreatePOItemRequest & { key: number })[]>([{ key: Date.now(), variant_id: 0, quantity: 1, unit_cost: 0 }]);

  const inp = "w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm text-gray-900 focus:outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100 transition-all placeholder:text-gray-300";

  const addItem = () => setItems((p) => [...p, { key: Date.now(), variant_id: 0, quantity: 1, unit_cost: 0 }]);
  const removeItem = (key: number) => setItems((p) => p.filter((i) => i.key !== key));
  const updateItem = (key: number, field: string, value: number) => setItems((p) => p.map((i) => i.key === key ? { ...i, [field]: value } : i));

  const subtotal = items.reduce((s, i) => s + i.quantity * i.unit_cost, 0);
  const isValid = supplierId > 0 && warehouseId > 0 && items.length > 0 && items.every((i) => i.variant_id > 0 && i.quantity > 0 && i.unit_cost > 0);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createMut.mutate({
      supplier_id: supplierId,
      warehouse_id: warehouseId,
      notes: notes.trim() || undefined,
      items: items.map(({ variant_id, quantity, unit_cost }) => ({ variant_id, quantity, unit_cost })),
    }, { onSuccess: () => router.push('/dashboard/admin/procurement/purchase-orders') });
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex items-center gap-3">
        <Link href="/dashboard/admin/procurement/purchase-orders" className="p-2 rounded-xl bg-white border border-gray-200 hover:bg-gray-50"><ArrowLeft size={18} className="text-gray-500" /></Link>
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center shadow-lg shadow-blue-200"><FileText className="text-white" size={22} /></div>
            Create Purchase Order
          </h1>
          <p className="text-sm text-gray-400 mt-1 ml-[52px]">Add items and submit for approval</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Header */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 space-y-4">
          <h3 className="text-sm font-bold text-gray-800 uppercase tracking-wide">Order Details</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">Supplier <span className="text-red-500">*</span></label>
              <select value={supplierId} onChange={(e) => setSupplierId(Number(e.target.value))} className={inp}>
                <option value={0}>Select supplier...</option>
                {suppliers?.filter((s) => s.is_active).map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">Warehouse <span className="text-red-500">*</span></label>
              <select value={warehouseId} onChange={(e) => setWarehouseId(Number(e.target.value))} className={inp}>
                <option value={0}>Select warehouse...</option>
                {warehouses?.filter((w) => w.is_active).map((w) => <option key={w.id} value={w.id}>{w.name} ({w.code})</option>)}
              </select>
            </div>
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">Notes</label>
            <textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={2} className={inp + ' resize-none'} placeholder="Internal notes" />
          </div>
        </div>

        {/* Line Items */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-gray-800 uppercase tracking-wide">Line Items</h3>
            <button type="button" onClick={addItem} className="flex items-center gap-1.5 text-sm text-blue-600 font-semibold hover:text-blue-700"><Plus size={15} /> Add Item</button>
          </div>
          <div className="space-y-3">
            {items.map((item, idx) => (
              <div key={item.key} className="flex items-end gap-3 p-4 bg-gray-50 rounded-xl">
                <div className="flex-1">
                  <label className="block text-xs font-semibold text-gray-500 mb-1">Variant ID {idx + 1}</label>
                  <input type="number" min="1" value={item.variant_id || ''} onChange={(e) => updateItem(item.key, 'variant_id', Number(e.target.value))} className={inp} placeholder="Variant ID" />
                </div>
                <div className="w-28">
                  <label className="block text-xs font-semibold text-gray-500 mb-1">Quantity</label>
                  <input type="number" min="1" value={item.quantity || ''} onChange={(e) => updateItem(item.key, 'quantity', Number(e.target.value))} className={inp} />
                </div>
                <div className="w-36">
                  <label className="block text-xs font-semibold text-gray-500 mb-1">Unit Cost (৳)</label>
                  <input type="number" min="0" step="0.01" value={item.unit_cost || ''} onChange={(e) => updateItem(item.key, 'unit_cost', Number(e.target.value))} className={inp} />
                </div>
                <div className="w-28 text-right">
                  <p className="text-xs text-gray-400 mb-1">Line Total</p>
                  <p className="text-sm font-bold text-gray-800">৳{(item.quantity * item.unit_cost).toLocaleString()}</p>
                </div>
                <button type="button" onClick={() => removeItem(item.key)} disabled={items.length <= 1} className="p-2 rounded-lg hover:bg-red-50 text-gray-400 hover:text-red-500 disabled:opacity-30"><Trash2 size={16} /></button>
              </div>
            ))}
          </div>
          <div className="flex justify-end pt-4 border-t border-gray-100">
            <div className="text-right">
              <p className="text-xs text-gray-400">Subtotal</p>
              <p className="text-xl font-bold text-gray-900">৳{subtotal.toLocaleString()}</p>
            </div>
          </div>
        </div>

        <div className="flex justify-end gap-3">
          <Link href="/dashboard/admin/procurement/purchase-orders" className="px-5 py-2.5 border border-gray-200 rounded-xl text-sm font-semibold text-gray-600 hover:bg-gray-50">Cancel</Link>
          <button type="submit" disabled={createMut.isPending || !isValid}
            className="flex items-center gap-2 px-6 py-2.5 bg-gradient-to-r from-blue-600 to-blue-500 text-white rounded-xl text-sm font-bold disabled:from-gray-300 disabled:to-gray-300 shadow-lg shadow-blue-200 disabled:shadow-none transition-all">
            {createMut.isPending ? <Loader2 className="animate-spin" size={15} /> : <Save size={15} />}
            {createMut.isPending ? 'Creating...' : 'Create Purchase Order'}
          </button>
        </div>
      </form>
    </div>
  );
}

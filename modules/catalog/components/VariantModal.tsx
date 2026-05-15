/**
 * VariantModal — Create/Edit variant (the sellable unit)
 */
'use client';

import { useState, useEffect } from 'react';
import { X, Save, Loader2, Package } from 'lucide-react';
import type { ProductVariant, CreateVariantRequest } from '@/types/product.types';

interface VariantModalProps {
  variant?: ProductVariant | null;
  onSubmit: (data: CreateVariantRequest) => void;
  onClose: () => void;
  loading?: boolean;
}

export function VariantModal({ variant, onSubmit, onClose, loading }: VariantModalProps) {
  const isEdit = !!variant;
  const [form, setForm] = useState<CreateVariantRequest>({
    name: '', sku: '', price: 0,
    discount_price: undefined, cost_price: undefined,
    weight: undefined, barcode: '', is_default: false,
  });

  useEffect(() => {
    if (variant) {
      setForm({
        name: variant.name || '', sku: variant.sku || '',
        price: Number(variant.price) || 0,
        discount_price: variant.discount_price ? Number(variant.discount_price) : undefined,
        cost_price: variant.cost_price ? Number(variant.cost_price) : undefined,
        weight: variant.weight ? Number(variant.weight) : undefined,
        barcode: variant.barcode || '', is_default: variant.is_default || false,
      });
    }
  }, [variant]);

  const update = (key: string, value: unknown) => setForm((p) => ({ ...p, [key]: value }));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const payload: CreateVariantRequest = { name: form.name.trim(), sku: form.sku.trim(), price: Number(form.price) };
    if (form.discount_price) payload.discount_price = Number(form.discount_price);
    if (form.cost_price) payload.cost_price = Number(form.cost_price);
    if (form.weight) payload.weight = Number(form.weight);
    if (form.barcode?.trim()) payload.barcode = form.barcode.trim();
    if (form.is_default) payload.is_default = true;
    onSubmit(payload);
  };

  const inputCls = "w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm text-gray-900 focus:outline-none focus:border-violet-400 focus:ring-2 focus:ring-violet-100 transition-all placeholder:text-gray-300";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm" onClick={onClose}>
      <div className="bg-white rounded-2xl w-full max-w-xl mx-4 shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 bg-gradient-to-r from-violet-50 to-white rounded-t-2xl">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-violet-100 flex items-center justify-center">
              <Package className="text-violet-600" size={20} />
            </div>
            <div>
              <h2 className="text-lg font-bold text-gray-800">{isEdit ? 'Edit Variant' : 'Add Variant'}</h2>
              <p className="text-xs text-gray-400">Sellable unit with pricing & SKU</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 rounded-xl hover:bg-gray-100 transition-colors"><X size={18} className="text-gray-400" /></button>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">Variant Name <span className="text-red-500">*</span></label>
              <input value={form.name} onChange={(e) => update('name', e.target.value)} placeholder="e.g., 1 KG, 5 KG" required className={inputCls} />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">SKU <span className="text-red-500">*</span></label>
              <input value={form.sku} onChange={(e) => update('sku', e.target.value.toUpperCase())} placeholder="e.g., RICE-BSH-1KG" required className={inputCls + ' font-mono'} />
            </div>
          </div>
          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">Price (৳) <span className="text-red-500">*</span></label>
              <input type="number" step="0.01" min="0" value={form.price || ''} onChange={(e) => update('price', e.target.value)} required className={inputCls} />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">Discount Price</label>
              <input type="number" step="0.01" min="0" value={form.discount_price || ''} onChange={(e) => update('discount_price', e.target.value || undefined)} placeholder="Optional" className={inputCls} />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">Cost Price</label>
              <input type="number" step="0.01" min="0" value={form.cost_price || ''} onChange={(e) => update('cost_price', e.target.value || undefined)} placeholder="Optional" className={inputCls} />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">Weight (kg)</label>
              <input type="number" step="0.01" min="0" value={form.weight || ''} onChange={(e) => update('weight', e.target.value || undefined)} placeholder="e.g., 1.00" className={inputCls} />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">Barcode</label>
              <input value={form.barcode || ''} onChange={(e) => update('barcode', e.target.value)} placeholder="EAN/UPC barcode" className={inputCls + ' font-mono'} />
            </div>
          </div>
          <div>
            <button type="button" onClick={() => update('is_default', !form.is_default)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all ${form.is_default ? 'bg-violet-50 text-violet-700 border-2 border-violet-200' : 'bg-gray-50 text-gray-500 border-2 border-gray-100'}`}>
              <span>{form.is_default ? '✅' : '⬜'}</span> Default Variant
            </button>
            <p className="text-xs text-gray-400 mt-1">Product-level pricing syncs from default variant</p>
          </div>
          <div className="flex justify-end gap-3 pt-3 border-t border-gray-100">
            <button type="button" onClick={onClose} className="px-5 py-2.5 border border-gray-200 rounded-xl text-sm font-semibold text-gray-600 hover:bg-gray-50 transition-colors">Cancel</button>
            <button type="submit" disabled={loading || !form.name.trim() || !form.sku.trim() || !form.price}
              className="flex items-center gap-2 px-6 py-2.5 bg-gradient-to-r from-violet-600 to-violet-500 text-white rounded-xl text-sm font-bold hover:from-violet-700 hover:to-violet-600 disabled:from-gray-300 disabled:to-gray-300 transition-all shadow-lg shadow-violet-200 disabled:shadow-none">
              {loading ? <Loader2 className="animate-spin" size={15} /> : <Save size={15} />}
              {loading ? 'Saving...' : isEdit ? 'Update' : 'Add Variant'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

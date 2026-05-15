/**
 * AdjustStockModal — Increase or decrease stock with reason tracking
 */
'use client';

import { useState } from 'react';
import { X, Save, Loader2, Settings2, TrendingUp, TrendingDown } from 'lucide-react';
import type { Warehouse } from '../types';

interface Props {
  variantId: number;
  variantName: string;
  warehouses: Warehouse[];
  availableStock?: number;
  defaultWarehouseId?: number;
  onSubmit: (data: { variant_id: number; warehouse_id: number; type: 'INCREASE' | 'DECREASE'; quantity: number; reason: string; notes?: string }) => void;
  onClose: () => void;
  loading?: boolean;
}

const REASONS = ['Damaged goods', 'Counting correction', 'Shrinkage', 'Sample/Promo', 'Return processing', 'Other'];

export function AdjustStockModal({ variantId, variantName, warehouses, availableStock, defaultWarehouseId, onSubmit, onClose, loading }: Props) {
  const [type, setType] = useState<'INCREASE' | 'DECREASE'>('INCREASE');
  const [warehouseId, setWarehouseId] = useState(defaultWarehouseId || warehouses[0]?.id || 0);
  const [quantity, setQuantity] = useState<number>(0);
  const [reason, setReason] = useState('');
  const [notes, setNotes] = useState('');

  const inputCls = "w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm text-gray-900 focus:outline-none focus:border-amber-400 focus:ring-2 focus:ring-amber-100 transition-all placeholder:text-gray-300";
  const isValid = warehouseId && quantity > 0 && reason.trim();
  const exceedsAvail = type === 'DECREASE' && availableStock !== undefined && quantity > availableStock;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (exceedsAvail) return;
    onSubmit({ variant_id: variantId, warehouse_id: warehouseId, type, quantity, reason, notes: notes.trim() || undefined });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm" onClick={onClose}>
      <div className="bg-white rounded-2xl w-full max-w-md mx-4 shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 bg-gradient-to-r from-amber-50 to-white rounded-t-2xl">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-100 flex items-center justify-center"><Settings2 className="text-amber-600" size={20} /></div>
            <div><h2 className="text-lg font-bold text-gray-800">Adjust Stock</h2><p className="text-xs text-gray-400">{variantName}</p></div>
          </div>
          <button onClick={onClose} className="p-2 rounded-xl hover:bg-gray-100"><X size={18} className="text-gray-400" /></button>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="grid grid-cols-2 gap-2">
            {(['INCREASE', 'DECREASE'] as const).map((t) => (
              <button key={t} type="button" onClick={() => setType(t)}
                className={`flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-sm font-semibold border-2 transition-all ${type === t ? (t === 'INCREASE' ? 'border-emerald-300 bg-emerald-50 text-emerald-700' : 'border-red-300 bg-red-50 text-red-700') : 'border-gray-100 text-gray-400'}`}>
                {t === 'INCREASE' ? <TrendingUp size={16} /> : <TrendingDown size={16} />}
                {t === 'INCREASE' ? 'Increase' : 'Decrease'}
              </button>
            ))}
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">Warehouse <span className="text-red-500">*</span></label>
            <select value={warehouseId} onChange={(e) => setWarehouseId(Number(e.target.value))} className={inputCls}>
              {warehouses.filter((w) => w.is_active).map((w) => <option key={w.id} value={w.id}>{w.name}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">Quantity <span className="text-red-500">*</span></label>
            <input type="number" min="1" value={quantity || ''} onChange={(e) => setQuantity(Number(e.target.value))} className={inputCls} />
            {exceedsAvail && <p className="text-xs text-red-500 mt-1">Cannot exceed available stock ({availableStock})</p>}
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">Reason <span className="text-red-500">*</span></label>
            <select value={reason} onChange={(e) => setReason(e.target.value)} className={inputCls}>
              <option value="">Select reason...</option>
              {REASONS.map((r) => <option key={r} value={r}>{r}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">Note</label>
            <textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={2} placeholder="Additional details" className={inputCls + ' resize-none'} />
          </div>
          <div className="flex justify-end gap-3 pt-3 border-t border-gray-100">
            <button type="button" onClick={onClose} className="px-5 py-2.5 border border-gray-200 rounded-xl text-sm font-semibold text-gray-600 hover:bg-gray-50">Cancel</button>
            <button type="submit" disabled={loading || !isValid || exceedsAvail}
              className="flex items-center gap-2 px-6 py-2.5 bg-gradient-to-r from-amber-600 to-amber-500 text-white rounded-xl text-sm font-bold disabled:from-gray-300 disabled:to-gray-300 shadow-lg shadow-amber-200 disabled:shadow-none transition-all">
              {loading ? <Loader2 className="animate-spin" size={15} /> : <Save size={15} />}
              {loading ? 'Processing...' : 'Adjust Stock'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

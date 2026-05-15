/**
 * TransferModal — Move stock between warehouses
 */
'use client';

import { useState } from 'react';
import { X, Save, Loader2, ArrowRightLeft } from 'lucide-react';
import type { Warehouse } from '../types';

interface Props {
  variantId: number;
  variantName: string;
  warehouses: Warehouse[];
  sourceWarehouseId?: number;
  availableStock?: number;
  onSubmit: (data: { variant_id: number; source_warehouse_id: number; destination_warehouse_id: number; quantity: number; notes?: string }) => void;
  onClose: () => void;
  loading?: boolean;
}

export function TransferModal({ variantId, variantName, warehouses, sourceWarehouseId, availableStock, onSubmit, onClose, loading }: Props) {
  const active = warehouses.filter((w) => w.is_active);
  const [srcId, setSrcId] = useState(sourceWarehouseId || active[0]?.id || 0);
  const [dstId, setDstId] = useState(active[1]?.id || 0);
  const [quantity, setQuantity] = useState<number>(0);
  const [notes, setNotes] = useState('');

  const inputCls = "w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm text-gray-900 focus:outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 transition-all placeholder:text-gray-300";
  const sameWH = srcId === dstId;
  const exceedsAvail = availableStock !== undefined && quantity > availableStock;
  const isValid = srcId && dstId && !sameWH && quantity > 0 && !exceedsAvail;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({ variant_id: variantId, source_warehouse_id: srcId, destination_warehouse_id: dstId, quantity, notes: notes.trim() || undefined });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm" onClick={onClose}>
      <div className="bg-white rounded-2xl w-full max-w-md mx-4 shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 bg-gradient-to-r from-indigo-50 to-white rounded-t-2xl">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-100 flex items-center justify-center"><ArrowRightLeft className="text-indigo-600" size={20} /></div>
            <div><h2 className="text-lg font-bold text-gray-800">Transfer Stock</h2><p className="text-xs text-gray-400">{variantName}</p></div>
          </div>
          <button onClick={onClose} className="p-2 rounded-xl hover:bg-gray-100"><X size={18} className="text-gray-400" /></button>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">Source Warehouse <span className="text-red-500">*</span></label>
            <select value={srcId} onChange={(e) => setSrcId(Number(e.target.value))} className={inputCls}>
              {active.map((w) => <option key={w.id} value={w.id}>{w.name} ({w.code})</option>)}
            </select>
          </div>
          <div className="flex justify-center"><ArrowRightLeft className="text-gray-300" size={20} /></div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">Destination Warehouse <span className="text-red-500">*</span></label>
            <select value={dstId} onChange={(e) => setDstId(Number(e.target.value))} className={inputCls}>
              {active.filter((w) => w.id !== srcId).map((w) => <option key={w.id} value={w.id}>{w.name} ({w.code})</option>)}
            </select>
            {sameWH && <p className="text-xs text-red-500 mt-1">Source and destination must be different</p>}
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">Quantity <span className="text-red-500">*</span></label>
            <input type="number" min="1" value={quantity || ''} onChange={(e) => setQuantity(Number(e.target.value))} className={inputCls} />
            {exceedsAvail && <p className="text-xs text-red-500 mt-1">Exceeds available stock ({availableStock})</p>}
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">Note</label>
            <textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={2} placeholder="Transfer reason" className={inputCls + ' resize-none'} />
          </div>
          <div className="flex justify-end gap-3 pt-3 border-t border-gray-100">
            <button type="button" onClick={onClose} className="px-5 py-2.5 border border-gray-200 rounded-xl text-sm font-semibold text-gray-600 hover:bg-gray-50">Cancel</button>
            <button type="submit" disabled={loading || !isValid}
              className="flex items-center gap-2 px-6 py-2.5 bg-gradient-to-r from-indigo-600 to-indigo-500 text-white rounded-xl text-sm font-bold disabled:from-gray-300 disabled:to-gray-300 shadow-lg shadow-indigo-200 disabled:shadow-none transition-all">
              {loading ? <Loader2 className="animate-spin" size={15} /> : <ArrowRightLeft size={15} />}
              {loading ? 'Transferring...' : 'Transfer'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

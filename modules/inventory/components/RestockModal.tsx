/**
 * RestockModal — Add stock to a variant in a warehouse
 */
'use client';

import { useState } from 'react';
import { X, Save, Loader2, PackagePlus } from 'lucide-react';
import type { Warehouse } from '../types';

interface Props {
  variantId: number;
  variantName: string;
  warehouses: Warehouse[];
  defaultWarehouseId?: number;
  onSubmit: (data: { variant_id: number; warehouse_id: number; quantity: number; notes?: string }) => void;
  onClose: () => void;
  loading?: boolean;
}

export function RestockModal({ variantId, variantName, warehouses, defaultWarehouseId, onSubmit, onClose, loading }: Props) {
  const [warehouseId, setWarehouseId] = useState(defaultWarehouseId || warehouses[0]?.id || 0);
  const [quantity, setQuantity] = useState<number>(0);
  const [notes, setNotes] = useState('');
  const [confirmed, setConfirmed] = useState(false);

  const wh = warehouses.find((w) => w.id === warehouseId);
  const inputCls = "w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm text-gray-900 focus:outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100 transition-all placeholder:text-gray-300";

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!confirmed) { setConfirmed(true); return; }
    onSubmit({ variant_id: variantId, warehouse_id: warehouseId, quantity, notes: notes.trim() || undefined });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm" onClick={onClose}>
      <div className="bg-white rounded-2xl w-full max-w-md mx-4 shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 bg-gradient-to-r from-blue-50 to-white rounded-t-2xl">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-100 flex items-center justify-center"><PackagePlus className="text-blue-600" size={20} /></div>
            <div><h2 className="text-lg font-bold text-gray-800">Restock</h2><p className="text-xs text-gray-400">{variantName}</p></div>
          </div>
          <button onClick={onClose} className="p-2 rounded-xl hover:bg-gray-100"><X size={18} className="text-gray-400" /></button>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {confirmed ? (
            <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 text-center">
              <p className="text-sm font-semibold text-blue-800">Confirm Restock</p>
              <p className="text-lg font-bold text-blue-900 mt-2">+{quantity.toLocaleString()} units</p>
              <p className="text-xs text-blue-600 mt-1">to {wh?.name || 'Warehouse'}</p>
            </div>
          ) : (
            <>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">Warehouse <span className="text-red-500">*</span></label>
                <select value={warehouseId} onChange={(e) => setWarehouseId(Number(e.target.value))} className={inputCls}>
                  {warehouses.filter((w) => w.is_active).map((w) => <option key={w.id} value={w.id}>{w.name} ({w.code})</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">Quantity <span className="text-red-500">*</span></label>
                <input type="number" min="1" value={quantity || ''} onChange={(e) => setQuantity(Number(e.target.value))} placeholder="Enter quantity" className={inputCls} />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">Reference Note</label>
                <textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={2} placeholder="Optional note" className={inputCls + ' resize-none'} />
              </div>
            </>
          )}
          <div className="flex justify-end gap-3 pt-3 border-t border-gray-100">
            <button type="button" onClick={confirmed ? () => setConfirmed(false) : onClose} className="px-5 py-2.5 border border-gray-200 rounded-xl text-sm font-semibold text-gray-600 hover:bg-gray-50">
              {confirmed ? 'Back' : 'Cancel'}
            </button>
            <button type="submit" disabled={loading || !warehouseId || quantity < 1}
              className="flex items-center gap-2 px-6 py-2.5 bg-gradient-to-r from-blue-600 to-blue-500 text-white rounded-xl text-sm font-bold disabled:from-gray-300 disabled:to-gray-300 shadow-lg shadow-blue-200 disabled:shadow-none transition-all">
              {loading ? <Loader2 className="animate-spin" size={15} /> : <Save size={15} />}
              {loading ? 'Processing...' : confirmed ? 'Confirm Restock' : 'Continue'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

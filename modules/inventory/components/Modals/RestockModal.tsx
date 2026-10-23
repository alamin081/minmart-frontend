/**
 * RestockModal — Restock with batch tracking, live preview
 */
'use client';

import { useState, useCallback, useEffect, useRef } from 'react';
import { X, Loader2, AlertTriangle, ChevronDown, ChevronUp, Sparkles, Package, Truck, FileText } from 'lucide-react';
import { useRestock } from '../../hooks/useStockMutations';
import { computeStockState, formatStockDisplay, generateBatchNumber } from '../../utils/inventory.utils';
import { STOCK_STATUS_CONFIG, NOTES_MAX_LENGTH } from '../../constants/inventory.constants';
import type { StockItem, RestockDto, StockStatus } from '../../types/inventory.types';

interface RestockModalProps {
  item: StockItem | null;
  onClose: () => void;
}

type RestockType = 'direct' | 'purchase_order';

export function RestockModal({ item, onClose }: RestockModalProps) {
  const modalRef = useRef<HTMLDivElement>(null);
  const [restockType, setRestockType] = useState<RestockType>('direct');
  const [quantity, setQuantity] = useState<number | ''>('');
  const [supplierId, setSupplierId] = useState<number | undefined>();
  const [showBatch, setShowBatch] = useState(false);
  const [batchNumber, setBatchNumber] = useState('');
  const [mfgDate, setMfgDate] = useState('');
  const [expiryDate, setExpiryDate] = useState('');
  const [poRef, setPoRef] = useState('');
  const [notes, setNotes] = useState('');

  const restockMut = useRestock({ onSuccess: onClose });

  // Reset on item change
  useEffect(() => {
    if (item) {
      setRestockType('direct');
      setQuantity('');
      setSupplierId(undefined);
      setShowBatch(false);
      setBatchNumber('');
      setMfgDate('');
      setExpiryDate('');
      setPoRef('');
      setNotes('');
    }
  }, [item]);

  // Focus trap + Escape
  useEffect(() => {
    if (!item) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', handleKey);
      document.body.style.overflow = '';
    };
  }, [item, onClose]);

  const handleSubmit = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();
      if (!item || !quantity || quantity <= 0) return;

      const dto: RestockDto = {
        variantId: item.variantId,
        warehouseId: item.warehouseId,
        quantity: Number(quantity),
        referenceType: restockType,
        ...(supplierId && { supplierId }),
        ...(batchNumber && { batchNumber }),
        ...(mfgDate && { manufacturingDate: mfgDate }),
        ...(expiryDate && { expiryDate }),
        ...(restockType === 'purchase_order' && poRef && { purchaseOrderRef: poRef }),
        ...(notes.trim() && { notes: notes.trim() }),
      };

      restockMut.mutate(dto);
    },
    [item, restockType, quantity, supplierId, batchNumber, mfgDate, expiryDate, poRef, notes, restockMut],
  );

  if (!item) return null;

  const { available } = computeStockState(item.stock, item.reservedStock, item.lowStockThreshold);
  const qty = Number(quantity) || 0;
  const newStock = item.stock + qty;
  const newAvailable = newStock - item.reservedStock;
  const newStatusCfg = STOCK_STATUS_CONFIG[newAvailable <= 0 ? 'OUT_OF_STOCK' : newAvailable <= item.lowStockThreshold ? 'LOW_STOCK' : 'IN_STOCK'];

  const today = new Date().toISOString().slice(0, 10);
  const isExpiryClose = expiryDate && new Date(expiryDate).getTime() - Date.now() < 30 * 24 * 60 * 60 * 1000 && new Date(expiryDate).getTime() > Date.now();
  const isExpiryPast = expiryDate && new Date(expiryDate) < new Date(today);
  const isMfgFuture = mfgDate && new Date(mfgDate) > new Date();
  const canSubmit = qty > 0 && !restockMut.isPending && !isExpiryPast && !isMfgFuture;

  const inputCls = 'w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm text-gray-900 focus:outline-none focus:border-violet-400 focus:ring-2 focus:ring-violet-100 transition-all placeholder:text-gray-300';

  return (
    <>
      <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm" onClick={onClose} aria-hidden="true" />
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-label="Restock">
        <div ref={modalRef} className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[85vh] flex flex-col" onClick={(e) => e.stopPropagation()}>
          {/* Header */}
          <div className="px-6 py-4 border-b border-gray-100 shrink-0">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold text-gray-900">Restock: {item.variant.product.name}</h2>
                <p className="text-xs text-gray-400 mt-0.5">{item.variant.unitDisplay} · SKU: {item.variant.sku}</p>
              </div>
              <button onClick={onClose} className="p-2 rounded-lg hover:bg-gray-100 text-gray-400" aria-label="Close"><X size={20} /></button>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-5">
            {/* Restock Type Selector */}
            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase mb-2">Restock Type</label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setRestockType('direct')}
                  className={`flex items-center gap-2 px-4 py-3 rounded-xl border-2 text-sm font-semibold transition-all ${
                    restockType === 'direct'
                      ? 'border-violet-500 bg-violet-50 text-violet-700'
                      : 'border-gray-200 bg-white text-gray-500 hover:border-gray-300'
                  }`}
                >
                  <Truck size={16} />
                  Direct Restock
                </button>
                <button
                  type="button"
                  onClick={() => setRestockType('purchase_order')}
                  className={`flex items-center gap-2 px-4 py-3 rounded-xl border-2 text-sm font-semibold transition-all ${
                    restockType === 'purchase_order'
                      ? 'border-violet-500 bg-violet-50 text-violet-700'
                      : 'border-gray-200 bg-white text-gray-500 hover:border-gray-300'
                  }`}
                >
                  <FileText size={16} />
                  PO Restock
                </button>
              </div>
            </div>

            {/* Current state */}
            <div className="grid grid-cols-3 gap-3">
              {[
                { label: 'Available', value: formatStockDisplay(available), color: available === 0 ? 'text-red-600' : 'text-gray-900' },
                { label: 'Reserved', value: formatStockDisplay(item.reservedStock), color: 'text-gray-500' },
                { label: 'Threshold', value: formatStockDisplay(item.lowStockThreshold), color: 'text-gray-500' },
              ].map((s) => (
                <div key={s.label} className="bg-gray-50 rounded-xl p-3 text-center">
                  <p className="text-[10px] font-semibold text-gray-400 uppercase">{s.label}</p>
                  <p className={`text-lg font-bold ${s.color} tabular-nums`}>{s.value}</p>
                </div>
              ))}
            </div>

            {/* Quantity */}
            <div>
              <label htmlFor="restock-qty" className="block text-sm font-semibold text-gray-700 mb-1.5">
                Quantity to Add <span className="text-red-500">*</span>
              </label>
              <input
                id="restock-qty"
                type="number"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value ? Math.max(1, parseInt(e.target.value)) : '')}
                min={1}
                placeholder="Enter quantity..."
                className={inputCls}
                autoFocus
              />
              {/* Live preview */}
              {qty > 0 && (
                <div className="mt-2 flex items-center gap-2 text-xs">
                  <span className="text-gray-500">Stock after restock:</span>
                  <span className="font-bold text-gray-800 tabular-nums">{formatStockDisplay(newAvailable)}</span>
                  <span className={`inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full text-[10px] font-bold border ${newStatusCfg.bgColor} ${newStatusCfg.color} ${newStatusCfg.borderColor}`}>
                    {newStatusCfg.label}
                  </span>
                </div>
              )}
            </div>

            {/* Error banner */}
            {restockMut.error && (
              <div className="flex items-start gap-2 bg-red-50 border border-red-200 rounded-xl px-4 py-3">
                <AlertTriangle size={14} className="text-red-500 mt-0.5 shrink-0" />
                <p className="text-xs text-red-600">{(restockMut.error as { message?: string })?.message || 'Failed to restock'}</p>
              </div>
            )}

            {/* Batch details (collapsible) */}
            <div className="border border-gray-200 rounded-xl overflow-hidden">
              <button
                type="button"
                onClick={() => setShowBatch(!showBatch)}
                className="w-full flex items-center justify-between px-4 py-3 hover:bg-gray-50 transition-colors"
              >
                <span className="text-sm font-semibold text-gray-700">Track this batch</span>
                {showBatch ? <ChevronUp size={14} className="text-gray-400" /> : <ChevronDown size={14} className="text-gray-400" />}
              </button>
              {showBatch && (
                <div className="px-4 pb-4 space-y-3 border-t border-gray-100">
                  {/* Batch # */}
                  <div className="mt-3">
                    <label className="block text-xs font-medium text-gray-500 mb-1">Batch Number</label>
                    <div className="flex gap-2">
                      <input value={batchNumber} onChange={(e) => setBatchNumber(e.target.value)} placeholder="BATCH-20240115-A1B2" className={inputCls} />
                      <button type="button" onClick={() => setBatchNumber(generateBatchNumber())} className="flex items-center gap-1 px-3 py-2 bg-violet-50 text-violet-700 text-xs font-bold rounded-xl hover:bg-violet-100 border border-violet-200 shrink-0" title="Auto-generate">
                        <Sparkles size={12} /> Auto
                      </button>
                    </div>
                  </div>
                  {/* Mfg Date */}
                  <div>
                    <label className="block text-xs font-medium text-gray-500 mb-1">Manufacturing Date</label>
                    <input type="date" value={mfgDate} onChange={(e) => setMfgDate(e.target.value)} max={today} className={inputCls} />
                    {isMfgFuture && <p className="text-xs text-red-500 mt-1">Manufacturing date must be in the past</p>}
                  </div>
                  {/* Expiry Date */}
                  <div>
                    <label className="block text-xs font-medium text-gray-500 mb-1">Expiry Date</label>
                    <input type="date" value={expiryDate} onChange={(e) => setExpiryDate(e.target.value)} className={inputCls} />
                    {isExpiryPast && <p className="text-xs text-red-500 mt-1">Expiry date must be in the future</p>}
                    {isExpiryClose && !isExpiryPast && (
                      <div className="flex items-start gap-1.5 mt-1.5 text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
                        <AlertTriangle size={12} className="mt-0.5 shrink-0" />
                        This batch expires soon. Verify before restocking.
                      </div>
                    )}
                  </div>
                  {/* PO — only shown if PO mode is active inside batch section */}
                  {restockType === 'purchase_order' && (
                    <div>
                      <label className="block text-xs font-medium text-gray-500 mb-1">Purchase Order #</label>
                      <input value={poRef} onChange={(e) => setPoRef(e.target.value)} placeholder="PO-2024-001" className={inputCls} />
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* PO Reference — shown outside batch section for PO mode */}
            {restockType === 'purchase_order' && !showBatch && (
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">Purchase Order # <span className="text-gray-400 font-normal">(optional)</span></label>
                <input value={poRef} onChange={(e) => setPoRef(e.target.value)} placeholder="PO-2024-001" className={inputCls} />
              </div>
            )}

            {/* Notes */}
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1">Notes (optional)</label>
              <textarea value={notes} onChange={(e) => setNotes(e.target.value)} maxLength={NOTES_MAX_LENGTH} rows={2} placeholder="Any additional notes..." className={`${inputCls} resize-none`} />
              <p className="text-xs text-gray-400 text-right mt-0.5">{notes.length}/{NOTES_MAX_LENGTH}</p>
            </div>
          </form>

          {/* Footer */}
          <div className="px-6 py-4 border-t border-gray-100 flex items-center justify-end gap-2 shrink-0">
            <button type="button" onClick={onClose} className="px-4 py-2.5 border border-gray-200 rounded-xl text-sm font-semibold text-gray-600 hover:bg-gray-50">Cancel</button>
            <button
              onClick={handleSubmit as unknown as React.MouseEventHandler}
              disabled={!canSubmit}
              className="flex items-center gap-1.5 px-5 py-2.5 bg-violet-600 text-white rounded-xl text-sm font-bold hover:bg-violet-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors shadow-sm"
            >
              {restockMut.isPending ? <><Loader2 size={14} className="animate-spin" /> Restocking...</> : `Confirm Restock (+${formatStockDisplay(qty)} units)`}
            </button>
          </div>
        </div>
      </div>
    </>
  );
}

/**
 * AdjustStockModal — Set/Add/Remove with live preview + reason
 */
'use client';

import { useState, useCallback, useEffect, useRef } from 'react';
import { X, Loader2, AlertTriangle, Info } from 'lucide-react';
import { useAdjustStock } from '../../hooks/useStockMutations';
import { computeStockState, formatStockDisplay, calculateAdjustedStock } from '../../utils/inventory.utils';
import { STOCK_STATUS_CONFIG, ADJUSTMENT_REASONS, NOTES_MAX_LENGTH } from '../../constants/inventory.constants';
import { AdjustmentType, type StockItem, type AdjustStockDto, type StockStatus } from '../../types/inventory.types';

interface AdjustStockModalProps {
  item: StockItem | null;
  onClose: () => void;
}

const TYPE_CARDS: { value: AdjustmentType; label: string; description: string }[] = [
  { value: AdjustmentType.SET, label: 'Set Exact Amount', description: 'Stock physically counted to be exactly X units' },
  { value: AdjustmentType.ADD, label: 'Add Stock', description: 'Found additional stock / counting correction' },
  { value: AdjustmentType.REMOVE, label: 'Remove Stock', description: 'Damaged, expired, or lost items' },
];

export function AdjustStockModal({ item, onClose }: AdjustStockModalProps) {
  const modalRef = useRef<HTMLDivElement>(null);
  const [adjustType, setAdjustType] = useState<AdjustmentType>(AdjustmentType.SET);
  const [quantity, setQuantity] = useState<number | ''>('');
  const [reason, setReason] = useState('');
  const [notes, setNotes] = useState('');

  const adjustMut = useAdjustStock({ onSuccess: onClose });

  useEffect(() => {
    if (item) {
      setAdjustType(AdjustmentType.SET);
      setQuantity('');
      setReason('');
      setNotes('');
    }
  }, [item]);

  useEffect(() => {
    if (!item) return;
    const handleKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', handleKey);
    document.body.style.overflow = 'hidden';
    return () => { document.removeEventListener('keydown', handleKey); document.body.style.overflow = ''; };
  }, [item, onClose]);

  const handleSubmit = useCallback((e: React.FormEvent) => {
    e.preventDefault();
    if (!item || quantity === '' || !reason) return;

    const dto: AdjustStockDto = {
      variantId: item.variant_id,
      warehouseId: item.warehouse_id,
      adjustmentType: adjustType,
      quantity: Number(quantity),
      reason,
      ...(notes.trim() && { notes: notes.trim() }),
    };

    adjustMut.mutate(dto);
  }, [item, adjustType, quantity, reason, notes, adjustMut]);

  if (!item) return null;

  const { available } = computeStockState(item.stock, item.reserved_stock, item.low_stock_threshold);
  const qty = Number(quantity) || 0;
  const adjusted = calculateAdjustedStock(item.stock, adjustType, qty);
  const newAvailable = adjusted.newStock - item.reserved_stock;
  const newStatus: StockStatus = newAvailable <= 0 ? 'OUT_OF_STOCK' as StockStatus : newAvailable <= item.low_stock_threshold ? 'LOW_STOCK' as StockStatus : 'IN_STOCK' as StockStatus;
  const newStatusCfg = STOCK_STATUS_CONFIG[newStatus];

  const isOtherReason = reason === 'other';
  const needsNotes = isOtherReason && !notes.trim();
  const canSubmit = qty >= 0 && quantity !== '' && reason && !needsNotes && adjusted.isValid && !adjustMut.isPending;

  const inputCls = 'w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm text-gray-900 focus:outline-none focus:border-violet-400 focus:ring-2 focus:ring-violet-100 transition-all placeholder:text-gray-300';

  return (
    <>
      <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm" onClick={onClose} aria-hidden="true" />
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-label="Adjust Stock">
        <div ref={modalRef} className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[85vh] flex flex-col" onClick={(e) => e.stopPropagation()}>
          {/* Header */}
          <div className="px-6 py-4 border-b border-gray-100 shrink-0">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold text-gray-900">Adjust Stock: {item.variant.product.name}</h2>
                <p className="text-xs text-gray-400 mt-0.5">{item.variant.unit_display} · SKU: {item.variant.sku}</p>
              </div>
              <button onClick={onClose} className="p-2 rounded-lg hover:bg-gray-100 text-gray-400" aria-label="Close"><X size={20} /></button>
            </div>
            <div className="flex items-start gap-1.5 mt-3 text-xs text-blue-700 bg-blue-50 border border-blue-200 rounded-lg px-3 py-2">
              <Info size={12} className="mt-0.5 shrink-0" />
              Use for corrections only. For new stock arrivals, use Restock.
            </div>
          </div>

          <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-5">
            {/* Current state */}
            <div className="grid grid-cols-3 gap-3">
              {[
                { label: 'Available', value: formatStockDisplay(available) },
                { label: 'Stock', value: formatStockDisplay(item.stock) },
                { label: 'Reserved', value: formatStockDisplay(item.reserved_stock) },
              ].map((s) => (
                <div key={s.label} className="bg-gray-50 rounded-xl p-3 text-center">
                  <p className="text-[10px] font-semibold text-gray-400 uppercase">{s.label}</p>
                  <p className="text-lg font-bold text-gray-900 tabular-nums">{s.value}</p>
                </div>
              ))}
            </div>

            {/* Adjustment type radio cards */}
            <div className="space-y-2">
              <p className="text-sm font-semibold text-gray-700">Adjustment Type</p>
              {TYPE_CARDS.map((tc) => (
                <label
                  key={tc.value}
                  className={`flex items-start gap-3 p-4 rounded-xl border-2 cursor-pointer transition-all ${
                    adjustType === tc.value
                      ? 'border-violet-400 bg-violet-50/30'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <input
                    type="radio"
                    name="adjustType"
                    value={tc.value}
                    checked={adjustType === tc.value}
                    onChange={() => { setAdjustType(tc.value); setQuantity(''); }}
                    className="mt-0.5 accent-violet-600"
                  />
                  <div>
                    <p className="text-sm font-semibold text-gray-800">{tc.label}</p>
                    <p className="text-xs text-gray-400 mt-0.5">{tc.description}</p>
                  </div>
                </label>
              ))}
            </div>

            {/* Quantity input */}
            <div>
              <label htmlFor="adjust-qty" className="block text-sm font-semibold text-gray-700 mb-1.5">
                {adjustType === AdjustmentType.SET ? 'New stock count' : adjustType === AdjustmentType.ADD ? 'Units to add' : 'Units to remove'} <span className="text-red-500">*</span>
              </label>
              <input
                id="adjust-qty"
                type="number"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value ? Math.max(0, parseInt(e.target.value)) : '')}
                min={0}
                placeholder={adjustType === AdjustmentType.SET ? String(item.stock) : '0'}
                className={inputCls}
              />
              {/* Remove error */}
              {adjustType === AdjustmentType.REMOVE && qty > 0 && !adjusted.isValid && (
                <p className="text-xs text-red-500 mt-1">Cannot remove more than available stock</p>
              )}
            </div>

            {/* Live Preview */}
            {quantity !== '' && qty >= 0 && (
              <div className="bg-gray-50 border border-gray-200 rounded-xl p-4 space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-500">Before:</span>
                  <span className="font-semibold text-gray-700 tabular-nums">{formatStockDisplay(item.stock)} units</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-500">After:</span>
                  <span className={`font-bold tabular-nums ${adjusted.isValid ? 'text-gray-900' : 'text-red-600'}`}>
                    {adjusted.isValid ? formatStockDisplay(adjusted.newStock) : 'Invalid'} units
                  </span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-500">Change:</span>
                  <span className={`font-bold tabular-nums ${adjusted.change > 0 ? 'text-emerald-600' : adjusted.change < 0 ? 'text-red-600' : 'text-gray-400'}`}>
                    {adjusted.change > 0 ? '+' : ''}{formatStockDisplay(adjusted.change)} units
                  </span>
                </div>
                {adjusted.isValid && (
                  <div className="flex items-center justify-between text-sm pt-1 border-t border-gray-200">
                    <span className="text-gray-500">New Status:</span>
                    <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full border ${newStatusCfg.bgColor} ${newStatusCfg.color} ${newStatusCfg.borderColor}`}>
                      {newStatusCfg.label}
                    </span>
                  </div>
                )}
              </div>
            )}

            {/* Error banner */}
            {adjustMut.error && (
              <div className="flex items-start gap-2 bg-red-50 border border-red-200 rounded-xl px-4 py-3">
                <AlertTriangle size={14} className="text-red-500 mt-0.5 shrink-0" />
                <p className="text-xs text-red-600">{(adjustMut.error as { message?: string })?.message || 'Failed to adjust stock'}</p>
              </div>
            )}

            {/* Reason */}
            <div>
              <label htmlFor="adjust-reason" className="block text-sm font-semibold text-gray-700 mb-1.5">
                Reason <span className="text-red-500">*</span>
              </label>
              <select id="adjust-reason" value={reason} onChange={(e) => setReason(e.target.value)} className={`${inputCls} cursor-pointer`}>
                <option value="">Select a reason...</option>
                {ADJUSTMENT_REASONS.map((r) => (
                  <option key={r.value} value={r.value}>{r.label}</option>
                ))}
              </select>
            </div>

            {/* Notes */}
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1">
                Notes {isOtherReason ? <span className="text-red-500">*</span> : '(optional)'}
              </label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                maxLength={NOTES_MAX_LENGTH}
                rows={2}
                placeholder={isOtherReason ? 'Required — describe the adjustment reason...' : 'Any additional notes...'}
                className={`${inputCls} resize-none`}
              />
              {needsNotes && <p className="text-xs text-red-500 mt-1">Notes required when reason is &quot;Other&quot;</p>}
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
              {adjustMut.isPending ? <><Loader2 size={14} className="animate-spin" /> Adjusting...</> : 'Confirm Adjustment'}
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
